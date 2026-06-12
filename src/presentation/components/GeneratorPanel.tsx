import { useState } from "react";
import { GeneratePasswordOptions } from "../../application/use-cases/GeneratePassword";

interface Props {
  generate: (options: GeneratePasswordOptions) => string;
}

export function GeneratorPanel({ generate }: Props) {
  const [options, setOptions] = useState<GeneratePasswordOptions>({
    length: 20,
    lowercase: true,
    uppercase: true,
    digits: true,
    symbols: true
  });
  const [output, setOutput] = useState(() => generate(options));
  const [copied, setCopied] = useState(false);

  const regenerate = (next: GeneratePasswordOptions) => {
    setOptions(next);
    try {
      setOutput(generate(next));
    } catch {
      setOutput("");
    }
  };

  const copy = async () => {
    await navigator.clipboard.writeText(output);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const toggle = (key: keyof Omit<GeneratePasswordOptions, "length">) =>
    regenerate({ ...options, [key]: !options[key] });

  return (
    <div className="generator">
      <div className="output">
        <span>{output || "Elegí al menos un tipo de carácter"}</span>
        <span style={{ display: "flex", gap: 4 }}>
          <button className="btn-icon" onClick={() => regenerate(options)} aria-label="Generar otra">
            ↻
          </button>
          <button className="btn-icon" onClick={copy} aria-label="Copiar generada">
            {copied ? "✓" : "copiar"}
          </button>
        </span>
      </div>
      <div className="controls">
        <label>
          Longitud {options.length}
          <input
            type="range"
            min={8}
            max={48}
            value={options.length}
            onChange={(e) => regenerate({ ...options, length: Number(e.target.value) })}
          />
        </label>
        <label>
          <input type="checkbox" checked={options.lowercase} onChange={() => toggle("lowercase")} />
          a-z
        </label>
        <label>
          <input type="checkbox" checked={options.uppercase} onChange={() => toggle("uppercase")} />
          A-Z
        </label>
        <label>
          <input type="checkbox" checked={options.digits} onChange={() => toggle("digits")} />
          0-9
        </label>
        <label>
          <input type="checkbox" checked={options.symbols} onChange={() => toggle("symbols")} />
          #$%
        </label>
      </div>
    </div>
  );
}
