import { VaultRepository } from "../../domain/repositories/VaultRepository";
import { EncryptedPayload } from "../../domain/services/CryptoService";

const SCHEMA_VERSION = 1;

interface StoredBlob {
  version: number;
  payload: EncryptedPayload;
  savedAt: string;
}

/**
 * Adaptador de persistencia sobre localStorage.
 * Sólo guarda el blob cifrado: si alguien inspecciona el storage,
 * ve base64 sin la clave para descifrarlo.
 */
export class LocalStorageVaultRepository implements VaultRepository {
  constructor(private readonly storageKey: string = "keepsafe.vault") {}

  async save(payload: EncryptedPayload): Promise<void> {
    const blob: StoredBlob = {
      version: SCHEMA_VERSION,
      payload,
      savedAt: new Date().toISOString()
    };
    localStorage.setItem(this.storageKey, JSON.stringify(blob));
  }

  async load(): Promise<EncryptedPayload | null> {
    const raw = localStorage.getItem(this.storageKey);
    if (!raw) return null;
    try {
      const blob = JSON.parse(raw) as StoredBlob;
      if (blob.version !== SCHEMA_VERSION) return null;
      return blob.payload;
    } catch {
      return null;
    }
  }

  async exists(): Promise<boolean> {
    return localStorage.getItem(this.storageKey) !== null;
  }

  async clear(): Promise<void> {
    localStorage.removeItem(this.storageKey);
  }
}
