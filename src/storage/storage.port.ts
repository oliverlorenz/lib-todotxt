/**
 * Listener invoked whenever the stored todo.txt content changes.
 *
 * @param content - The new raw content, or `undefined` when the document was
 *   removed from the backing store.
 */
export type TodoTxtChangeListener = (content: string | undefined) => void;

/**
 * Cancels a previously registered {@link TodoTxtChangeListener}. Calling it more
 * than once is a no-op.
 */
export type Unsubscribe = () => void;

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

  /**
   * Subscribes to content changes. The listener fires both for writes made
   * through this adapter and for external changes to the backing store (e.g. a
   * file edited on disk or a remote document updated out of band), as far as the
   * concrete adapter can observe them.
   *
   * @param listener - Called with the new content on every change.
   * @returns A function that removes the listener.
   */
  onChanged(listener: TodoTxtChangeListener): Unsubscribe;
}
