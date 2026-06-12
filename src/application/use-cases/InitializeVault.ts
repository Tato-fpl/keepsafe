import { User } from "../../domain/entities/User";
import { Vault } from "../../domain/entities/Vault";
import { ValidationError } from "../../domain/errors/DomainErrors";
import { VaultSession } from "../session/VaultSession";

export interface InitializeVaultInput {
  username: string;
  masterPassword: string;
}

/** Crea el usuario y su bóveda vacía, y la deja desbloqueada y persistida. */
export class InitializeVaultUseCase {
  constructor(private readonly session: VaultSession) {}

  async execute(input: InitializeVaultInput): Promise<Vault> {
    if (input.masterPassword.length < 8) {
      throw new ValidationError("La contraseña maestra debe tener al menos 8 caracteres.");
    }
    const user = User.create(crypto.randomUUID(), input.username);
    const vault = Vault.create(crypto.randomUUID(), user);
    this.session.open(vault, input.masterPassword);
    await this.session.persist();
    return vault;
  }
}
