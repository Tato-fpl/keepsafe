import { PasswordEntry, PasswordEntryProps } from "./Password";
import { User, UserProps } from "./User";
import { EntryNotFoundError } from "../errors/DomainErrors";

export interface VaultSnapshot {
  id: string;
  owner: UserProps;
  entries: PasswordEntryProps[];
}

/**
 * Raíz de agregado: la bóveda contiene al usuario dueño y sus entradas.
 * Toda mutación de entradas pasa por acá para mantener invariantes.
 */
export class Vault {
  private readonly _id: string;
  private readonly _owner: User;
  private _entries: Map<string, PasswordEntry>;

  private constructor(id: string, owner: User, entries: PasswordEntry[]) {
    this._id = id;
    this._owner = owner;
    this._entries = new Map(entries.map((e) => [e.id, e]));
  }

  static create(id: string, owner: User): Vault {
    return new Vault(id, owner, []);
  }

  static restore(snapshot: VaultSnapshot): Vault {
    const owner = User.restore({
      ...snapshot.owner,
      createdAt: new Date(snapshot.owner.createdAt)
    });
    const entries = snapshot.entries.map((p) =>
      PasswordEntry.restore({
        ...p,
        createdAt: new Date(p.createdAt),
        updatedAt: new Date(p.updatedAt)
      })
    );
    return new Vault(snapshot.id, owner, entries);
  }

  addEntry(entry: PasswordEntry): void {
    this._entries.set(entry.id, entry);
  }

  getEntry(id: string): PasswordEntry {
    const entry = this._entries.get(id);
    if (!entry) throw new EntryNotFoundError(id);
    return entry;
  }

  removeEntry(id: string): void {
    if (!this._entries.delete(id)) throw new EntryNotFoundError(id);
  }

  search(query: string): PasswordEntry[] {
    const q = query.trim().toLowerCase();
    if (!q) return this.entries;
    return this.entries.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.username.toLowerCase().includes(q) ||
        (e.url ?? "").toLowerCase().includes(q)
    );
  }

  get id() { return this._id; }
  get owner() { return this._owner; }
  get entries(): PasswordEntry[] {
    return [...this._entries.values()].sort((a, b) => a.title.localeCompare(b.title));
  }
  get size() { return this._entries.size; }

  toSnapshot(): VaultSnapshot {
    return {
      id: this._id,
      owner: this._owner.toJSON(),
      entries: this.entries.map((e) => e.toJSON())
    };
  }
}
