export interface GeneratePasswordOptions {
  length: number;
  lowercase: boolean;
  uppercase: boolean;
  digits: boolean;
  symbols: boolean;
}

const SETS = {
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  digits: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{};:,.<>?"
} as const;

/**
 * Genera contraseñas con crypto.getRandomValues (no Math.random)
 * usando muestreo por rechazo para evitar sesgo de módulo.
 */
export class GeneratePasswordUseCase {
  execute(options: GeneratePasswordOptions): string {
    const pools = (Object.keys(SETS) as (keyof typeof SETS)[]).filter((k) => options[k]);
    if (pools.length === 0 || options.length < 4) {
      throw new Error("Elegí al menos un tipo de carácter y una longitud de 4 o más.");
    }

    const alphabet = pools.map((k) => SETS[k]).join("");
    const chars: string[] = [];

    // Garantiza al menos un carácter de cada conjunto elegido.
    for (const pool of pools) chars.push(this.pick(SETS[pool]));
    while (chars.length < options.length) chars.push(this.pick(alphabet));

    // Mezcla Fisher-Yates con aleatoriedad criptográfica.
    for (let i = chars.length - 1; i > 0; i--) {
      const j = this.randomInt(i + 1);
      [chars[i], chars[j]] = [chars[j], chars[i]];
    }
    return chars.join("");
  }

  private pick(pool: string): string {
    return pool[this.randomInt(pool.length)];
  }

  private randomInt(maxExclusive: number): number {
    const limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
    const buf = new Uint32Array(1);
    let value: number;
    do {
      crypto.getRandomValues(buf);
      value = buf[0];
    } while (value >= limit);
    return value % maxExclusive;
  }
}
