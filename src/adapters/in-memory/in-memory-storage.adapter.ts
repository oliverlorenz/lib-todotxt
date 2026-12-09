import type { TodoTxtChangeListener, TodoTxtStorage, Unsubscribe } from '../../storage/index.js';

/**
 * In-memory implementation of the {@link TodoTxtStorage} port.
 *
 * @remarks
 * Intended primarily for tests and ephemeral use. State lives only in this
 * instance; nothing is persisted beyond the process. Because it is a storage
 * adapter, holding mutable content is its explicit purpose. As there is no
 * backing store outside the instance, {@link InMemoryTodoTxtStorage.onChanged}
 * only fires for writes made through this adapter.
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

  private readonly listeners = new Set<TodoTxtChangeListener>();

  /** @inheritDoc */
  public read(): Promise<string | undefined> {
    return Promise.resolve(this.content);
  }

  /** @inheritDoc */
  public write(content: string): Promise<void> {
    this.content = content;
    this.emitChange(content);
    return Promise.resolve();
  }

  /** @inheritDoc */
  public onChanged(listener: TodoTxtChangeListener): Unsubscribe {
    this.listeners.add(listener);
    return (): void => {
      this.listeners.delete(listener);
    };
  }

  private emitChange(content: string | undefined): void {
    for (const listener of this.listeners) {
      listener(content);
    }
  }
}
