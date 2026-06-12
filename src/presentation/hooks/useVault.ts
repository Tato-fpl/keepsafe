import { useCallback, useEffect, useState } from "react";
import { container } from "../../container";
import { PasswordEntry } from "../../domain/entities/Password";
import { DomainError } from "../../domain/errors/DomainErrors";
import { AddPasswordInput } from "../../application/use-cases/AddPassword";
import { UpdatePasswordInput } from "../../application/use-cases/UpdatePassword";

export type VaultStatus = "loading" | "setup" | "locked" | "unlocked";

const errorMessage = (e: unknown): string =>
  e instanceof DomainError ? e.message : "Ocurrió un error inesperado.";

/** Adaptador React: traduce los casos de uso a estado de la UI. */
export function useVault() {
  const [status, setStatus] = useState<VaultStatus>("loading");
  const [entries, setEntries] = useState<PasswordEntry[]>([]);
  const [ownerName, setOwnerName] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    container.repository.exists().then((exists) => setStatus(exists ? "locked" : "setup"));
  }, []);

  const refresh = useCallback(() => {
    const vault = container.session.current;
    setEntries(vault.entries);
    setOwnerName(vault.owner.username);
  }, []);

  const run = useCallback(
    async (action: () => Promise<void>) => {
      setError(null);
      try {
        await action();
        return true;
      } catch (e) {
        setError(errorMessage(e));
        return false;
      }
    },
    []
  );

  const initialize = (username: string, masterPassword: string) =>
    run(async () => {
      await container.useCases.initializeVault.execute({ username, masterPassword });
      refresh();
      setStatus("unlocked");
    });

  const unlock = (masterPassword: string) =>
    run(async () => {
      await container.useCases.unlockVault.execute(masterPassword);
      refresh();
      setStatus("unlocked");
    });

  const lock = () => {
    container.useCases.lockVault.execute();
    setEntries([]);
    setStatus("locked");
    setError(null);
  };

  const addEntry = (input: AddPasswordInput) =>
    run(async () => {
      await container.useCases.addPassword.execute(input);
      refresh();
    });

  const updateEntry = (input: UpdatePasswordInput) =>
    run(async () => {
      await container.useCases.updatePassword.execute(input);
      refresh();
    });

  const deleteEntry = (id: string) =>
    run(async () => {
      await container.useCases.deletePassword.execute(id);
      refresh();
    });

  const generatePassword = (options: Parameters<typeof container.useCases.generatePassword.execute>[0]) =>
    container.useCases.generatePassword.execute(options);

  return {
    status, entries, ownerName, error, setError,
    initialize, unlock, lock,
    addEntry, updateEntry, deleteEntry, generatePassword
  };
}
