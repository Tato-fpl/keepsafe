import { WebCryptoService } from "./infrastructure/crypto/WebCryptoService";
import { LocalStorageVaultRepository } from "./infrastructure/storage/LocalStorageVaultRepository";
import { VaultSession } from "./application/session/VaultSession";
import { InitializeVaultUseCase } from "./application/use-cases/InitializeVault";
import { UnlockVaultUseCase } from "./application/use-cases/UnlockVault";
import { LockVaultUseCase } from "./application/use-cases/LockVault";
import { AddPasswordUseCase } from "./application/use-cases/AddPassword";
import { UpdatePasswordUseCase } from "./application/use-cases/UpdatePassword";
import { DeletePasswordUseCase } from "./application/use-cases/DeletePassword";
import { GeneratePasswordUseCase } from "./application/use-cases/GeneratePassword";

/**
 * Composition root: el único lugar donde las capas se conectan.
 * Domain y Application nunca importan de Infrastructure;
 * acá se inyectan las implementaciones concretas.
 */
const cryptoService = new WebCryptoService();
const repository = new LocalStorageVaultRepository();
const session = new VaultSession(repository, cryptoService);

export const container = {
  repository,
  session,
  useCases: {
    initializeVault: new InitializeVaultUseCase(session),
    unlockVault: new UnlockVaultUseCase(repository, cryptoService, session),
    lockVault: new LockVaultUseCase(session),
    addPassword: new AddPasswordUseCase(session),
    updatePassword: new UpdatePasswordUseCase(session),
    deletePassword: new DeletePasswordUseCase(session),
    generatePassword: new GeneratePasswordUseCase()
  }
} as const;
