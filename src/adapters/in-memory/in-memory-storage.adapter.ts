import type { TodoTxtStorage } from '../../storage';

/**
 * In-memory implementation of the {@link TodoTxtStorage} port.
 *
 * @remarks
 * Intended primarily for tests and ephemeral use. State lives only in this
 * instance; nothing is persisted beyond the process. Because it is a storage
 * adapter, holding mutable content is its explicit purpose.
 */
export class InMemoryTodoTxtStorage implements TodoTxtStorage {
  /**
   * Creates an in-memory storage adapter.
   *
   * @param initialContent - Optional content the store starts with.
   * @returns A new adapter instance.
   */
  public static createInstance(initialContent?: string): InMemoryTodoTxtStorage {
    return new InMemoryTodoTxtStorage(initialContent);
  }

  /**
   * @param content - Optional content the store starts with.
   */
  constructor(private content?: string) {}

  /** @inheritDoc */
  public read(): Promise<string | undefined> {
    return Promise.resolve(this.content);
  }

  /** @inheritDoc */
  public write(content: string): Promise<void> {
    this.content = content;
    return Promise.resolve();
  }
}
