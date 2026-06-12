import { ValidationError } from "../errors/DomainErrors";

export interface UserProps {
  id: string;
  username: string;
  createdAt: Date;
}

/** Entidad de dominio: el dueño de la bóveda en este dispositivo. */
export class User {
  private props: UserProps;

  private constructor(props: UserProps) {
    if (!props.username.trim()) throw new ValidationError("El nombre de usuario es obligatorio.");
    this.props = props;
  }

  static create(id: string, username: string): User {
    return new User({ id, username: username.trim(), createdAt: new Date() });
  }

  static restore(props: UserProps): User {
    return new User(props);
  }

  get id() { return this.props.id; }
  get username() { return this.props.username; }
  get createdAt() { return this.props.createdAt; }

  toJSON(): UserProps {
    return { ...this.props };
  }
}
