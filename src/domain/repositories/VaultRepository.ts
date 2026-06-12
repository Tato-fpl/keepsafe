import { EncryptedPayload } from "../services/CryptoService";

/**
 * Puerto de persistencia: el repositorio sólo conoce blobs cifrados.
 * La bóveda nunca se persiste en texto plano.
 */
export interface VaultRepository {
  save(payload: EncryptedPayload): Promise<void>;
  load(): Promise<EncryptedPayload | null>;
  exists(): Promise<boolean>;
  clear(): Promise<void>;
}
