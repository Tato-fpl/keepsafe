import { FormEvent, useState } from "react";
import { PasswordEntry } from "../../domain/entities/Password";
import { AddPasswordInput } from "../../application/use-cases/AddPassword";
import { GeneratePasswordOptions } from "../../application/use-cases/GeneratePassword";

interface Props {
  entry?: PasswordEntry;
  generate: (options: GeneratePasswordOptions) => string;
  onSubmit: (input: AddPasswordInput) => Promise<boolean>;
  onClose: () => void;
}

export function EntryForm({ entry, generate, onSubmit, onClose }: Props) {
  const [form, setForm] = useState<AddPasswordInput>({
    title: entry?.title ?? "",
    username: entry?.username ?? "",
    secret: entry?.secret ?? "",
    url: entry?.url ?? "",
    notes: entry?.notes ?? ""
  });
  const [busy, setBusy] = useState(false);

  const set = (key: keyof AddPasswordInput, value: string) =>
    setForm((f) => ({ ...f, [key]: value }));

  const suggest = () =>
    set("secret", generate({ length: 20, lowercase: true, uppercase: true, digits: true, symbols: true }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    const ok = await onSubmit(form);
    setBusy(false);
    if (ok) onClose();
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>{entry ? "Editar entrada" : "Nueva entrada"}</h2>

        <div className="field">
          <label htmlFor="f-title">Título</label>
          <input id="f-title" value={form.title} onChange={(e) => set("title", e.target.value)} required autoFocus />
        </div>

        <div className="field">
          <label htmlFor="f-user">Usuario / email</label>
          <input id="f-user" value={form.username} onChange={(e) => set("username", e.target.value)} />
        </div>

        <div className="field">
          <label htmlFor="f-secret">Contraseña</label>
          <div className="secret-row">
            <input
              id="f-secret"
              value={form.secret}
              onChange={(e) => set("secret", e.target.value)}
              required
              style={{ fontFamily: "var(--font-mono)" }}
            />
            <button type="button" className="btn" onClick={suggest}>
              Generar
            </button>
          </div>
        </div>

        <div className="field">
          <label htmlFor="f-url">URL</label>
          <input id="f-url" value={form.url} onChange={(e) => set("url", e.target.value)} placeholder="https://…" />
        </div>

        <div className="field">
          <label htmlFor="f-notes">Notas</label>
          <textarea id="f-notes" rows={3} value={form.notes} onChange={(e) => set("notes", e.target.value)} />
        </div>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? "Guardando…" : "Guardar"}
          </button>
        </div>
      </form>
    </div>
  );
}
