import type { DateString, Metadata, Priority, TaskProps } from './task.types.js';

/**
 * Immutable domain entity representing a single todo.txt task.
 *
 * @remarks
 * Instances are never mutated. Every `with…` method returns a **new** `Task`,
 * leaving the original untouched. This keeps the domain free of shared mutable
 * state and makes tasks safe to share across the application.
 *
 * The class is storage- and format-agnostic: it knows nothing about files,
 * networks, or the raw todo.txt string syntax. Conversion to and from text is
 * the sole responsibility of the parser in the `parser` domain.
 */
export class Task {
  /**
   * Creates a {@link Task} from a complete set of properties.
   *
   * @param props - The normalized task data.
   * @returns A new, immutable task instance.
   */
  public static fromProps(props: TaskProps): Task {
    return new Task(props);
  }

  /**
   * @param props - The normalized task data backing this entity.
   */
  constructor(private readonly props: TaskProps) {}

  /** Whether the task is marked complete. */
  public get completed(): boolean {
    return this.props.completed;
  }

  /** The task priority, or `undefined` when none is set. */
  public get priority(): Priority | undefined {
    return this.props.priority;
  }

  /** The completion date, or `undefined` when not completed/unset. */
  public get completionDate(): DateString | undefined {
    return this.props.completionDate;
  }

  /** The creation date, or `undefined` when unset. */
  public get creationDate(): DateString | undefined {
    return this.props.creationDate;
  }

  /** The free-text description including inline tokens. */
  public get description(): string {
    return this.props.description;
  }

  /** All `+project` tags (without the `+`). */
  public get projects(): readonly string[] {
    return this.props.projects;
  }

  /** All `@context` tags (without the `@`). */
  public get contexts(): readonly string[] {
    return this.props.contexts;
  }

  /** Extracted `key:value` metadata. */
  public get metadata(): Metadata {
    return this.props.metadata;
  }

  /**
   * Returns a copy of this task with the given priority set.
   *
   * @param priority - The priority to apply.
   * @returns A new task with the updated priority.
   */
  public withPriority(priority: Priority): Task {
    return new Task({ ...this.props, priority });
  }

  /**
   * Returns a copy of this task with the priority removed.
   *
   * @returns A new task without a priority.
   */
  public withoutPriority(): Task {
    return new Task({ ...this.props, priority: undefined });
  }

  /**
   * Returns a copy of this task marked complete on the given date.
   *
   * @param completionDate - The date the task was completed.
   * @returns A new, completed task.
   */
  public complete(completionDate: DateString): Task {
    return new Task({ ...this.props, completed: true, completionDate });
  }

  /**
   * Returns a copy of this task marked as not complete, clearing the
   * completion date.
   *
   * @returns A new, uncompleted task.
   */
  public reopen(): Task {
    return new Task({ ...this.props, completed: false, completionDate: undefined });
  }
}
