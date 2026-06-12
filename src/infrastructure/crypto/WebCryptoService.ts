import { CryptoService, EncryptedPayload } from "../../domain/services/CryptoService";

/** Conversión binario <-> base64 sin depender de Node Buffer. */
const toBase64 = (bytes: Uint8Array): string => {
  let binary = "";
  bytes.forEach((b) => (binary += String.fromCharCode(b)));
  return btoa(binary);
};

const fromBase64 = (b64: string): Uint8Array => {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
};

/**
 * Adaptador de cifrado sobre la Web Crypto API.
 *
 * Esquema:
 *  - KDF:     PBKDF2 / SHA-256, 310.000 iteraciones (recomendación OWASP)
 *  - Cifrado: AES-256-GCM (autenticado: detecta contraseña incorrecta
 *             y manipulación del ciphertext)
 *  - Salt:    16 bytes aleatorios, nuevo por cada cifrado
 *  - IV:      12 bytes aleatorios, nuevo por cada cifrado (nunca se reutiliza)
 */
export class WebCryptoService implements CryptoService {
  static readonly DEFAULT_ITERATIONS = 310_000;
  static readonly SALT_LENGTH = 16;
  static readonly IV_LENGTH = 12;
  static readonly KEY_LENGTH_BITS = 256;

  private readonly subtle: SubtleCrypto;
  private readonly iterations: number;

  constructor(iterations: number = WebCryptoService.DEFAULT_ITERATIONS) {
    if (!globalThis.crypto?.subtle) {
      throw new Error("Web Crypto API no disponible en este entorno.");
    }
    this.subtle = globalThis.crypto.subtle;
    this.iterations = iterations;
  }

  generateSalt(): Uint8Array {
    return globalThis.crypto.getRandomValues(new Uint8Array(WebCryptoService.SALT_LENGTH));
  }

  private generateIV(): Uint8Array {
    return globalThis.crypto.getRandomValues(new Uint8Array(WebCryptoService.IV_LENGTH));
  }

  async deriveKey(masterPassword: string, salt: Uint8Array, iterations: number): Promise<CryptoKey> {
    const keyMaterial = await this.subtle.importKey(
      "raw",
      new TextEncoder().encode(masterPassword),
      "PBKDF2",
      false,
      ["deriveKey"]
    );

    return this.subtle.deriveKey(
      {
        name: "PBKDF2",
        salt: salt as BufferSource,
        iterations,
        hash: "SHA-256"
      },
      keyMaterial,
      { name: "AES-GCM", length: WebCryptoService.KEY_LENGTH_BITS },
      false, // la clave nunca es extraíble
      ["encrypt", "decrypt"]
    );
  }

  async encrypt(plaintext: string, masterPassword: string): Promise<EncryptedPayload> {
    const salt = this.generateSalt();
    const iv = this.generateIV();
    const key = await this.deriveKey(masterPassword, salt, this.iterations);

    const ciphertext = await this.subtle.encrypt(
      { name: "AES-GCM", iv: iv as BufferSource },
      key,
      new TextEncoder().encode(plaintext)
    );

    return {
      ciphertext: toBase64(new Uint8Array(ciphertext)),
      iv: toBase64(iv),
      salt: toBase64(salt),
      iterations: this.iterations
    };
  }

  async decrypt(payload: EncryptedPayload, masterPassword: string): Promise<string> {
    const salt = fromBase64(payload.salt);
    const iv = fromBase64(payload.iv);
    const key = await this.deriveKey(masterPassword, salt, payload.iterations);

    // AES-GCM lanza OperationError si la clave es incorrecta o el dato fue alterado.
    const plaintext = await this.subtle.decrypt(
      { name: "AES-GCM", iv: iv as BufferSource },
      key,
      fromBase64(payload.ciphertext) as BufferSource
    );

    return new TextDecoder().decode(plaintext);
  }
}
