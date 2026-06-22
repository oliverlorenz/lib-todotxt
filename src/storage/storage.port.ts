/**
 * Driven (secondary) port for reading and writing the **raw** todo.txt text.
 *
 * @remarks
 * This interface is the seam between the application core and any persistence
 * mechanism. The core depends only on this abstraction; concrete adapters
 * (in-memory, file system, and future Nextcloud/WebDAV implementations) plug in
 * behind it. The port deliberately speaks only in plain strings — it knows
 * nothing about tasks, parsing, or the todo.txt syntax.
 */
export interface TodoTxtStorage {
  /**
   * Reads the entire raw todo.txt content from the backing store.
   *
   * @returns The stored content, or `undefined` if no document exists yet.
   */
  read(): Promise<string | undefined>;

  /**
   * Writes the entire raw todo.txt content to the backing store, replacing any
   * existing content.
   *
   * @param content - The full document content to persist.
   */
  write(content: string): Promise<void>;
}
