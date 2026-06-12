import { FormEvent, useState } from "react";
import { Keyhole } from "./Keyhole";

interface Props {
  mode: "setup" | "locked";
  error: string | null;
  onInitialize: (username: string, masterPassword: string) => Promise<boolean>;
  onUnlock: (masterPassword: string) => Promise<boolean>;
}

export function UnlockScreen({ mode, error, onInitialize, onUnlock }: Props) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const isSetup = mode === "setup";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    if (isSetup) await onInitialize(username, password);
    else await onUnlock(password);
    setBusy(false);
  };

  return (
    <div className="unlock-wrap">
      <form className="unlock-card" onSubmit={submit}>
        <span className="keyhole-big">
          <Keyhole size={40} />
        </span>
        <h1>{isSetup ? "Creá tu bóveda" : "KeepSafe"}</h1>
        <p className="sub">
          {isSetup
            ? "Tus contraseñas se cifran con AES-256 antes de tocar el disco."
            : "Ingresá tu contraseña maestra para descifrar la bóveda."}
        </p>

        {error && <div className="error-banner">{error}</div>}

        {isSetup && (
          <div className="field">
            <label htmlFor="username">Nombre de usuario</label>
            <input
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="off"
              required
            />
          </div>
        )}

        <div className="field">
          <label htmlFor="master">Contraseña maestra</label>
          <input
            id="master"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus={!isSetup}
            required
          />
        </div>

        <button className="btn btn-primary" disabled={busy}>
          {busy ? "Descifrando…" : isSetup ? "Crear bóveda" : "Desbloquear"}
        </button>
      </form>
    </div>
  );
}
