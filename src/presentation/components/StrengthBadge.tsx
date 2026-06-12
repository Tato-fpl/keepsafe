import { PasswordStrength } from "../../domain/entities/Password";

export function StrengthBadge({ strength }: { strength: PasswordStrength }) {
  const className = `strength strength-${strength.replace(" ", "-")}`;
  return (
    <span className={className}>
      <span className="dot" />
      {strength}
    </span>
  );
}
