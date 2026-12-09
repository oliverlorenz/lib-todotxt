import { TodoTxtParser } from '../parser/index.js';

import type { TodoTxtStorage } from '../storage/index.js';
import type { TaskList } from '../task-list/index.js';

/**
 * Application service that orchestrates the storage port and the parser to
 * load and save todo.txt documents as domain {@link TaskList}s.
 *
 * @remarks
 * This is the primary entry point for consumers. It depends only on the
 * {@link TodoTxtStorage} abstraction and the pure {@link TodoTxtParser}, so it
 * works unchanged with any adapter (in-memory, file system, or a future remote
 * one). All collaborators are injected — there is no hidden state.
 */
export class TodoTxtService {
  /**
   * Creates a service wired to the given storage adapter.
   *
   * @param storage - The storage adapter to read from and write to.
   * @param parser - Parser to use; defaults to a fresh {@link TodoTxtParser}.
   * @returns A new service instance.
   */
  public static createInstance(
    storage: TodoTxtStorage,
    parser: TodoTxtParser = TodoTxtParser.createInstance(),
  ): TodoTxtService {
    return new TodoTxtService(storage, parser);
  }

  /**
   * @param storage - The storage adapter to read from and write to.
   * @param parser - The parser used for text↔domain conversion.
   */
  constructor(
    private readonly storage: TodoTxtStorage,
    private readonly parser: TodoTxtParser,
  ) {}

  /**
   * Loads the todo.txt document from storage and parses it into a list.
   *
   * @returns The parsed task list, or `undefined` when no document exists yet.
   */
  public async load(): Promise<TaskList | undefined> {
    const raw = await this.storage.read();
    if (raw === undefined) {
      return undefined;
    }
    return this.parser.parseList(raw);
  }

  /**
   * Loads the todo.txt document, throwing if no document exists in storage.
   *
   * @returns The parsed task list.
   * @throws {Error} If the storage holds no document.
   */
  public async loadOrFail(): Promise<TaskList> {
    const list = await this.load();
    if (list === undefined) {
      throw new Error('Failed to load todo.txt: no document found in storage');
    }
    return list;
  }

  /**
   * Serializes the given list and persists it to storage, replacing any
   * existing content.
   *
   * @param list - The task list to persist.
   */
  public async save(list: TaskList): Promise<void> {
    const raw = this.parser.serializeList(list);
    await this.storage.write(raw);
  }
}
