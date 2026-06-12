import { VaultSession } from "../session/VaultSession";

export class DeletePasswordUseCase {
  constructor(private readonly session: VaultSession) {}

  async execute(id: string): Promise<void> {
    this.session.current.removeEntry(id);
    await this.session.persist();
  }
}
