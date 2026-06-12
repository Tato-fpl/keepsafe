import { useVault } from "./hooks/useVault";
import { UnlockScreen } from "./components/UnlockScreen";
import { VaultScreen } from "./components/VaultScreen";

export function App() {
  const vault = useVault();

  if (vault.status === "loading") return null;

  if (vault.status !== "unlocked") {
    return (
      <UnlockScreen
        mode={vault.status}
        error={vault.error}
        onInitialize={vault.initialize}
        onUnlock={vault.unlock}
      />
    );
  }

  return (
    <VaultScreen
      ownerName={vault.ownerName}
      entries={vault.entries}
      error={vault.error}
      onLock={vault.lock}
      onAdd={vault.addEntry}
      onUpdate={vault.updateEntry}
      onDelete={vault.deleteEntry}
      generate={vault.generatePassword}
    />
  );
}
