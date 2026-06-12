import { VaultSession } from "../session/VaultSession";

/** Descarta la bóveda en claro y la contraseña maestra de la memoria. */
export class LockVaultUseCase {
  constructor(private readonly session: VaultSession) {}

  execute(): void {
    this.session.lock();
  }
}
