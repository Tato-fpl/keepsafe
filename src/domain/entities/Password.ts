import { ValidationError } from "../errors/DomainErrors";

export interface PasswordEntryProps {
  id: string;
  title: string;
  username: string;
  secret: string;
  url?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export type PasswordStrength = "débil" | "media" | "fuerte" | "muy fuerte";

/**
 * Entidad de dominio: una credencial guardada dentro de la bóveda.
 * Invariantes: título y secreto no pueden ser vacíos.
 */
export class PasswordEntry {
  private props: PasswordEntryProps;

  private constructor(props: PasswordEntryProps) {
    PasswordEntry.validate(props);
    this.props = props;
  }

  static create(input: {
    id: string;
    title: string;
    username: string;
    secret: string;
    url?: string;
    notes?: string;
  }): PasswordEntry {
    const now = new Date();
    return new PasswordEntry({ ...input, createdAt: now, updatedAt: now });
  }

  /** Rehidrata una entidad desde persistencia, sin tocar las fechas. */
  static restore(props: PasswordEntryProps): PasswordEntry {
    return new PasswordEntry(props);
  }

  private static validate(props: PasswordEntryProps): void {
    if (!props.title.trim()) throw new ValidationError("El título es obligatorio.");
    if (!props.secret) throw new ValidationError("La contraseña no puede estar vacía.");
  }

  update(changes: Partial<Pick<PasswordEntryProps, "title" | "username" | "secret" | "url" | "notes">>): void {
    const next = { ...this.props, ...changes, updatedAt: new Date() };
    PasswordEntry.validate(next);
    this.props = next;
  }

  /** Heurística de fortaleza basada en longitud y variedad de caracteres. */
  get strength(): PasswordStrength {
    const s = this.props.secret;
    let score = 0;
    if (s.length >= 8) score++;
    if (s.length >= 12) score++;
    if (s.length >= 16) score++;
    if (/[a-z]/.test(s) && /[A-Z]/.test(s)) score++;
    if (/\d/.test(s)) score++;
    if (/[^a-zA-Z0-9]/.test(s)) score++;
    if (score <= 2) return "débil";
    if (score <= 3) return "media";
    if (score <= 5) return "fuerte";
    return "muy fuerte";
  }

  get id() { return this.props.id; }
  get title() { return this.props.title; }
  get username() { return this.props.username; }
  get secret() { return this.props.secret; }
  get url() { return this.props.url; }
  get notes() { return this.props.notes; }
  get createdAt() { return this.props.createdAt; }
  get updatedAt() { return this.props.updatedAt; }

  toJSON(): PasswordEntryProps {
    return { ...this.props };
  }
}
