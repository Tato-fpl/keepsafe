import { PasswordEntry } from "../../domain/entities/Password";
import { SecretField } from "./SecretField";
import { StrengthBadge } from "./StrengthBadge";

interface Props {
  entry: PasswordEntry;
  onEdit: () => void;
  onDelete: () => void;
}

export function EntryCard({ entry, onEdit, onDelete }: Props) {
  return (
    <article className="entry-card">
      <div className="entry-head">
        <span className="entry-title">{entry.title}</span>
        <StrengthBadge strength={entry.strength} />
      </div>

      {entry.url && (
        <a className="entry-url" href={entry.url} target="_blank" rel="noreferrer">
          {entry.url}
        </a>
      )}

      <div className="entry-body">
        <div className="kv">
          <span className="k">Usuario</span>
          <span className="v">
            <span className="mono-value">{entry.username || "—"}</span>
          </span>
        </div>
        <div className="kv">
          <span className="k">Contraseña</span>
          <span className="v">
            <SecretField secret={entry.secret} />
          </span>
        </div>
      </div>

      {entry.notes && <p className="entry-notes">{entry.notes}</p>}

      <div className="entry-actions">
        <button className="btn-icon" onClick={onEdit}>
          editar
        </button>
        <button className="btn-icon btn-danger" onClick={onDelete}>
          eliminar
        </button>
      </div>
    </article>
  );
}
