export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class InvalidMasterPasswordError extends DomainError {
  constructor() {
    super("La contraseña maestra es incorrecta.");
  }
}

export class EntryNotFoundError extends DomainError {
  constructor(id: string) {
    super(`No existe una entrada con id "${id}".`);
  }
}

export class VaultNotFoundError extends DomainError {
  constructor() {
    super("No hay ninguna bóveda creada en este dispositivo.");
  }
}

export class ValidationError extends DomainError {}
