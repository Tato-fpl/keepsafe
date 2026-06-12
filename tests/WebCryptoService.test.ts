import { describe, it, expect, beforeEach } from "vitest";
import { WebCryptoService } from "../src/infrastructure/crypto/WebCryptoService";
import { EncryptedPayload } from "../src/domain/services/CryptoService";

// Iteraciones reducidas para que la suite corra rápido.
// La seguridad del KDF no es lo que se testea acá, sino la corrección del esquema.
const TEST_ITERATIONS = 1_000;

describe("WebCryptoService", () => {
  let service: WebCryptoService;

  beforeEach(() => {
    service = new WebCryptoService(TEST_ITERATIONS);
  });

  describe("generateSalt", () => {
    it("genera salts de 16 bytes", () => {
      expect(service.generateSalt()).toHaveLength(WebCryptoService.SALT_LENGTH);
    });

    it("genera salts distintos en cada llamada", () => {
      const a = service.generateSalt();
      const b = service.generateSalt();
      expect(Array.from(a)).not.toEqual(Array.from(b));
    });
  });

  describe("deriveKey", () => {
    it("deriva una clave AES-GCM de 256 bits", async () => {
      const key = await service.deriveKey("master-123", service.generateSalt(), TEST_ITERATIONS);
      expect(key.algorithm).toMatchObject({ name: "AES-GCM", length: 256 });
      expect(key.usages).toEqual(expect.arrayContaining(["encrypt", "decrypt"]));
    });

    it("la clave derivada no es extraíble", async () => {
      const key = await service.deriveKey("master-123", service.generateSalt(), TEST_ITERATIONS);
      expect(key.extractable).toBe(false);
    });
  });

  describe("encrypt", () => {
    it("devuelve ciphertext, iv, salt e iteraciones", async () => {
      const payload = await service.encrypt("hola mundo", "master-123");
      expect(payload.ciphertext).toBeTruthy();
      expect(payload.iv).toBeTruthy();
      expect(payload.salt).toBeTruthy();
      expect(payload.iterations).toBe(TEST_ITERATIONS);
    });

    it("nunca incluye el texto plano en el payload", async () => {
      const secreto = "mi-contraseña-super-secreta";
      const payload = await service.encrypt(secreto, "master-123");
      expect(JSON.stringify(payload)).not.toContain(secreto);
    });

    it("usa IV y salt nuevos en cada cifrado (mismo input, ciphertext distinto)", async () => {
      const a = await service.encrypt("mismo texto", "misma-clave");
      const b = await service.encrypt("mismo texto", "misma-clave");
      expect(a.iv).not.toBe(b.iv);
      expect(a.salt).not.toBe(b.salt);
      expect(a.ciphertext).not.toBe(b.ciphertext);
    });
  });

  describe("decrypt", () => {
    it("recupera exactamente el texto original (roundtrip)", async () => {
      const original = JSON.stringify({ entries: [{ title: "Gmail", secret: "p4ssw0rd!" }] });
      const payload = await service.encrypt(original, "master-123");
      expect(await service.decrypt(payload, "master-123")).toBe(original);
    });

    it("soporta caracteres unicode (ñ, tildes, emojis)", async () => {
      const original = "contraseña: año 2026 🔐 ¡ÁÉÍÓÚ!";
      const payload = await service.encrypt(original, "master-123");
      expect(await service.decrypt(payload, "master-123")).toBe(original);
    });

    it("falla con una contraseña maestra incorrecta", async () => {
      const payload = await service.encrypt("dato sensible", "clave-correcta");
      await expect(service.decrypt(payload, "clave-incorrecta")).rejects.toThrow();
    });

    it("detecta manipulación del ciphertext (autenticación GCM)", async () => {
      const payload = await service.encrypt("dato sensible", "master-123");
      const bytes = Uint8Array.from(atob(payload.ciphertext), (c) => c.charCodeAt(0));
      bytes[0] ^= 0xff; // flip de bits en el primer byte
      const alterado: EncryptedPayload = {
        ...payload,
        ciphertext: btoa(String.fromCharCode(...bytes))
      };
      await expect(service.decrypt(alterado, "master-123")).rejects.toThrow();
    });

    it("falla si se altera el IV", async () => {
      const payload = await service.encrypt("dato sensible", "master-123");
      const otroIV = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(12))));
      await expect(service.decrypt({ ...payload, iv: otroIV }, "master-123")).rejects.toThrow();
    });

    it("falla si se altera el salt (la clave derivada cambia)", async () => {
      const payload = await service.encrypt("dato sensible", "master-123");
      const otroSalt = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(16))));
      await expect(service.decrypt({ ...payload, salt: otroSalt }, "master-123")).rejects.toThrow();
    });
  });

  describe("determinismo del KDF", () => {
    it("misma contraseña + mismo salt producen claves equivalentes", async () => {
      const salt = service.generateSalt();
      const keyA = await service.deriveKey("master-123", salt, TEST_ITERATIONS);
      const keyB = await service.deriveKey("master-123", salt, TEST_ITERATIONS);

      // Las claves no son extraíbles: se comprueba equivalencia funcional.
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const data = new TextEncoder().encode("prueba");
      const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, keyA, data);
      const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, keyB, ct);
      expect(new TextDecoder().decode(pt)).toBe("prueba");
    });
  });
});
