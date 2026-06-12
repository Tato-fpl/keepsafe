import { useMemo, useState } from "react";
import { PasswordEntry } from "../../domain/entities/Password";
import { AddPasswordInput } from "../../application/use-cases/AddPassword";
import { GeneratePasswordOptions } from "../../application/use-cases/GeneratePassword";
import { EntryCard } from "./EntryCard";
import { EntryForm } from "./EntryForm";
import { GeneratorPanel } from "./GeneratorPanel";
import { Keyhole } from "./Keyhole";

interface Props {
  ownerName: string;
  entries: PasswordEntry[];
  error: string | null;
  onLock: () => void;
  onAdd: (input: AddPasswordInput) => Promise<boolean>;
  onUpdate: (input: AddPasswordInput & { id: string }) => Promise<boolean>;
  onDelete: (id: string) => Promise<boolean>;
  generate: (options: GeneratePasswordOptions) => string;
}

export function VaultScreen(props: Props) {
  const [query, setQuery] = useState("");
  const [showGenerator, setShowGenerator] = useState(false);
  const [editing, setEditing] = useState<PasswordEntry | null>(null);
  const [creating, setCreating] = useState(false);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return props.entries;
    return props.entries.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.username.toLowerCase().includes(q) ||
        (e.url ?? "").toLowerCase().includes(q)
    );
  }, [props.entries, query]);

  return (
    <div className="shell">
      <header className="topbar">
        <span className="brand">
          <Keyhole /> KeepSafe
        </span>
        <span>
          <span className="owner">{props.ownerName}</span>
          <button className="btn btn-ghost" onClick={props.onLock}>
            Bloquear
          </button>
        </span>
      </header>

      {props.error && <div className="error-banner">{props.error}</div>}

      <div className="toolbar">
        <input
          type="search"
          placeholder={`Buscar entre ${props.entries.length} entradas…`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button className="btn" onClick={() => setShowGenerator((s) => !s)}>
          Generador
        </button>
        <button className="btn btn-primary" onClick={() => setCreating(true)}>
          + Nueva entrada
        </button>
      </div>

      {showGenerator && <GeneratorPanel generate={props.generate} />}

      {visible.length === 0 ? (
        <div className="empty">
          <div className="keyhole">
            <Keyhole size={34} />
          </div>
          {props.entries.length === 0
            ? "Tu bóveda está vacía. Agregá tu primera contraseña."
            : "Ninguna entrada coincide con la búsqueda."}
        </div>
      ) : (
        <div className="entry-list">
          {visible.map((entry) => (
            <EntryCard
              key={entry.id}
              entry={entry}
              onEdit={() => setEditing(entry)}
              onDelete={() => {
                if (confirm(`¿Eliminar "${entry.title}"?`)) props.onDelete(entry.id);
              }}
            />
          ))}
        </div>
      )}

      {creating && (
        <EntryForm generate={props.generate} onSubmit={props.onAdd} onClose={() => setCreating(false)} />
      )}

      {editing && (
        <EntryForm
          entry={editing}
          generate={props.generate}
          onSubmit={(input) => props.onUpdate({ id: editing.id, ...input })}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
