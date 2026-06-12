/** Resultado de un cifrado: todo lo necesario para descifrar después (menos la clave). */
export interface EncryptedPayload {
  /** Ciphertext en base64 (incluye el auth tag de GCM). */
  ciphertext: string;
  /** Vector de inicialización en base64, único por operación. */
  iv: string;
  /** Salt del KDF en base64. */
  salt: string;
  /** Iteraciones usadas en la derivación de clave. */
  iterations: number;
}

/**
 * Puerto de dominio para cifrado simétrico autenticado.
 * La implementación concreta (Web Crypto, Node, etc.) vive en Infrastructure.
 */
export interface CryptoService {
  /** Deriva una clave AES-256 a partir de la contraseña maestra y un salt. */
  deriveKey(masterPassword: string, salt: Uint8Array, iterations: number): Promise<CryptoKey>;
  /** Genera un salt aleatorio criptográficamente seguro. */
  generateSalt(): Uint8Array;
  /** Cifra texto plano con la contraseña maestra. Genera salt e IV nuevos. */
  encrypt(plaintext: string, masterPassword: string): Promise<EncryptedPayload>;
  /** Descifra un payload. Lanza si la contraseña es incorrecta o el dato fue alterado. */
  decrypt(payload: EncryptedPayload, masterPassword: string): Promise<string>;
}
