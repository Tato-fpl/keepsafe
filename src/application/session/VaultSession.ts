import { Vault } from "../../domain/entities/Vault";
import { VaultRepository } from "../../domain/repositories/VaultRepository";
import { CryptoService } from "../../domain/services/CryptoService";

/**
 * Estado de la sesión desbloqueada: mantiene la bóveda en claro
 * sólo en memoria, junto con la contraseña maestra para re-cifrar al guardar.
 * Al bloquear, todo se descarta.
 */
export class VaultSession {
  private vault: Vault | null = null;
  private masterPassword: string | null = null;

  constructor(
    private readonly repository: VaultRepository,
    private readonly crypto: CryptoService
  ) {}

  open(vault: Vault, masterPassword: string): void {
    this.vault = vault;
    this.masterPassword = masterPassword;
  }

  /** Re-cifra la bóveda completa y la persiste. Salt e IV nuevos en cada guardado. */
  async persist(): Promise<void> {
    if (!this.vault || !this.masterPassword) {
      throw new Error("No hay una sesión abierta.");
    }
    const plaintext = JSON.stringify(this.vault.toSnapshot());
    const payload = await this.crypto.encrypt(plaintext, this.masterPassword);
    await this.repository.save(payload);
  }

  lock(): void {
    this.vault = null;
    this.masterPassword = null;
  }

  get current(): Vault {
    if (!this.vault) throw new Error("La bóveda está bloqueada.");
    return this.vault;
  }

  get isUnlocked(): boolean {
    return this.vault !== null;
  }
}
