import type { Priority, Task } from '../task/index.js';

/**
 * Immutable collection of {@link Task} entities representing a full todo.txt
 * document in memory.
 *
 * @remarks
 * Like {@link Task}, this aggregate is immutable: mutating operations return a
 * new `TaskList`. It is a pure domain object and is unaware of how the data is
 * persisted or serialized.
 */
export class TaskList {
  /**
   * Creates an empty task list.
   *
   * @returns A new, empty list.
   */
  public static empty(): TaskList {
    return new TaskList([]);
  }

  /**
   * @param items - The tasks contained in this list, in document order.
   */
  constructor(private readonly items: readonly Task[]) {}

  /** The tasks in this list, in document order. */
  public get tasks(): readonly Task[] {
    return this.items;
  }

  /** The number of tasks in the list. */
  public get size(): number {
    return this.items.length;
  }

  /**
   * Returns a copy of the list with the given task appended.
   *
   * @param task - The task to add.
   * @returns A new list including the task.
   */
  public add(task: Task): TaskList {
    return new TaskList([...this.items, task]);
  }

  /**
   * Returns a copy of the list containing only tasks that match the predicate.
   *
   * @param predicate - Test applied to each task.
   * @returns A new, filtered list.
   */
  public filter(predicate: (task: Task) => boolean): TaskList {
    return new TaskList(this.items.filter(predicate));
  }

  /**
   * Returns a copy of the list containing only tasks tagged with the project.
   *
   * @param project - Project name without the `+` prefix.
   * @returns A new, filtered list.
   */
  public byProject(project: string): TaskList {
    return this.filter((task) => task.projects.includes(project));
  }

  /**
   * Returns a copy of the list containing only tasks tagged with the context.
   *
   * @param context - Context name without the `@` prefix.
   * @returns A new, filtered list.
   */
  public byContext(context: string): TaskList {
    return this.filter((task) => task.contexts.includes(context));
  }

  /**
   * Returns a copy of the list containing only tasks with the given priority.
   *
   * @param priority - Priority to match.
   * @returns A new, filtered list.
   */
  public byPriority(priority: Priority): TaskList {
    return this.filter((task) => task.priority === priority);
  }

  /**
   * Returns a copy of the list containing only completed tasks.
   *
   * @returns A new, filtered list.
   */
  public completed(): TaskList {
    return this.filter((task) => task.completed);
  }

  /**
   * Returns a copy of the list containing only open (not completed) tasks.
   *
   * @returns A new, filtered list.
   */
  public active(): TaskList {
    return this.filter((task) => !task.completed);
  }
}
