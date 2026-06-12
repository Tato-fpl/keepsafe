import { PasswordEntry } from "../../domain/entities/Password";
import { VaultSession } from "../session/VaultSession";

export interface UpdatePasswordInput {
  id: string;
  title?: string;
  username?: string;
  secret?: string;
  url?: string;
  notes?: string;
}

export class UpdatePasswordUseCase {
  constructor(private readonly session: VaultSession) {}

  async execute(input: UpdatePasswordInput): Promise<PasswordEntry> {
    const { id, ...changes } = input;
    const entry = this.session.current.getEntry(id);
    entry.update(changes);
    await this.session.persist();
    return entry;
  }
}
