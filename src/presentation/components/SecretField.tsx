import { useEffect, useRef, useState } from "react";

const GLYPHS = "!<>-_\\/[]{}—=+*^?#abcdefXYZ0123456789";

/**
 * Muestra un secreto oculto como puntos; al revelarlo, anima un
 * "descifrado" con caracteres aleatorios que convergen al valor real.
 */
export function SecretField({ secret }: { secret: string }) {
  const [revealed, setRevealed] = useState(false);
  const [display, setDisplay] = useState("");
  const [copied, setCopied] = useState(false);
  const frame = useRef<number | null>(null);

  useEffect(() => {
    if (!revealed) {
      setDisplay("");
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setDisplay(secret);
      return;
    }
    let step = 0;
    const total = 14;
    const tick = () => {
      step++;
      const settled = Math.floor((step / total) * secret.length);
      let out = secret.slice(0, settled);
      for (let i = settled; i < secret.length; i++) {
        out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      setDisplay(out);
      if (step < total) frame.current = window.setTimeout(tick, 35);
    };
    tick();
    return () => {
      if (frame.current) clearTimeout(frame.current);
    };
  }, [revealed, secret]);

  const copy = async () => {
    await navigator.clipboard.writeText(secret);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  return (
    <>
      {revealed ? (
        <span className="mono-value secret-revealed">{display}</span>
      ) : (
        <span className="mono-value secret-hidden">{"•".repeat(Math.min(secret.length, 14))}</span>
      )}
      <button
        className="btn-icon"
        onClick={() => setRevealed((r) => !r)}
        aria-label={revealed ? "Ocultar contraseña" : "Mostrar contraseña"}
      >
        {revealed ? "ocultar" : "ver"}
      </button>
      <button className="btn-icon" onClick={copy} aria-label="Copiar contraseña">
        {copied ? "copiado ✓" : "copiar"}
      </button>
    </>
  );
}
