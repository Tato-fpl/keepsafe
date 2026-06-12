import { Vault, VaultSnapshot } from "../../domain/entities/Vault";
import { InvalidMasterPasswordError, VaultNotFoundError } from "../../domain/errors/DomainErrors";
import { VaultRepository } from "../../domain/repositories/VaultRepository";
import { CryptoService } from "../../domain/services/CryptoService";
import { VaultSession } from "../session/VaultSession";

/** Carga el blob cifrado, lo descifra con la contraseña maestra y abre la sesión. */
export class UnlockVaultUseCase {
  constructor(
    private readonly repository: VaultRepository,
    private readonly crypto: CryptoService,
    private readonly session: VaultSession
  ) {}

  async execute(masterPassword: string): Promise<Vault> {
    const payload = await this.repository.load();
    if (!payload) throw new VaultNotFoundError();

    let plaintext: string;
    try {
      plaintext = await this.crypto.decrypt(payload, masterPassword);
    } catch {
      // AES-GCM no distingue "clave incorrecta" de "dato alterado": ambas fallan la autenticación.
      throw new InvalidMasterPasswordError();
    }

    const vault = Vault.restore(JSON.parse(plaintext) as VaultSnapshot);
    this.session.open(vault, masterPassword);
    return vault;
  }
}
