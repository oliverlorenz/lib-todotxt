/**
 * Priority of a task, expressed as a single uppercase letter `A`–`Z`,
 * where `A` is the highest priority.
 *
 * @see {@link https://github.com/todotxt/todo.txt#rule-2-priority-is-an-uppercase-character-from-a-z}
 */
export type Priority =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'J'
  | 'K'
  | 'L'
  | 'M'
  | 'N'
  | 'O'
  | 'P'
  | 'Q'
  | 'R'
  | 'S'
  | 'T'
  | 'U'
  | 'V'
  | 'W'
  | 'X'
  | 'Y'
  | 'Z';

/**
 * A calendar date in the todo.txt-mandated `YYYY-MM-DD` format.
 *
 * @remarks
 * The template-literal type provides lightweight compile-time guidance only;
 * full validation (valid month/day, zero-padding) happens at parse time.
 *
 * @see {@link https://github.com/todotxt/todo.txt#rule-3-the-default-date-format-is-yyyy-mm-dd}
 */
export type DateString = `${number}-${number}-${number}`;

/**
 * Arbitrary `key:value` metadata attached to a task (a.k.a. "add-ons" or tags).
 *
 * @remarks
 * The todo.txt format allows a key to appear multiple times, so every value is
 * preserved: each key maps to the list of its values in the order they appear
 * in the description.
 *
 * @see {@link https://github.com/todotxt/todo.txt#rule-2-format-for-special-key-value-tags}
 */
export type Metadata = ReadonlyMap<string, readonly string[]>;

/**
 * The complete, normalized data of a single todo.txt task.
 *
 * @remarks
 * `description` holds the human-readable text **without** the leading
 * completion marker, priority, or dates, but **including** the inline
 * `+project`, `@context`, and `key:value` tokens as written. The
 * {@link TaskProps.projects}, {@link TaskProps.contexts}, and
 * {@link TaskProps.metadata} fields are the extracted, queryable views of
 * those inline tokens.
 */
export type TaskProps = {
  /** Whether the task is marked complete (leading `x`). */
  readonly completed: boolean;
  /** Optional priority `(A)`–`(Z)`; `undefined` when none is set. */
  readonly priority?: Priority;
  /** Date the task was completed; only meaningful when {@link TaskProps.completed} is `true`. */
  readonly completionDate?: DateString;
  /** Date the task was created. */
  readonly creationDate?: DateString;
  /** Free-text description including inline project/context/metadata tokens. */
  readonly description: string;
  /** All `+project` tags referenced in the description, without the `+` prefix. */
  readonly projects: readonly string[];
  /** All `@context` tags referenced in the description, without the `@` prefix. */
  readonly contexts: readonly string[];
  /** Extracted `key:value` metadata. */
  readonly metadata: Metadata;
};
