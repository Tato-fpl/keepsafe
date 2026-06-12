import { PasswordEntry } from "../../domain/entities/Password";
import { VaultSession } from "../session/VaultSession";

export interface AddPasswordInput {
  title: string;
  username: string;
  secret: string;
  url?: string;
  notes?: string;
}

export class AddPasswordUseCase {
  constructor(private readonly session: VaultSession) {}

  async execute(input: AddPasswordInput): Promise<PasswordEntry> {
    const entry = PasswordEntry.create({ id: crypto.randomUUID(), ...input });
    this.session.current.addEntry(entry);
    await this.session.persist();
    return entry;
  }
}
