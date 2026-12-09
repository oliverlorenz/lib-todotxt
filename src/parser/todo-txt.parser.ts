import { TaskList } from '../task-list/index.js';
import { Task } from '../task/index.js';

import type { DateString, Priority } from '../task/index.js';

const COMPLETED_PATTERN = /^x\s+/;
const PRIORITY_PATTERN = /^\(([A-Z])\)(?:\s+|$)/;
const DATE_PATTERN = /^(\d{4}-\d{2}-\d{2})(?:\s+|$)/;
const METADATA_PATTERN = /^([^\s:]+):([^\s:]+)$/;
const PROJECT_PREFIX = '+';
const CONTEXT_PREFIX = '@';
const WHITESPACE = /\s+/;

/**
 * Pure, dependency-free converter between raw todo.txt text and the domain
 * model ({@link Task} / {@link TaskList}).
 *
 * @remarks
 * This is the heart of the hexagon. It has **no** knowledge of where the text
 * comes from or goes to — storage is handled entirely by adapters behind the
 * storage port. The parser uses no external libraries, only the standard
 * library.
 *
 * Robustness contract: parsing a single malformed line never throws from the
 * base methods; instead they return `undefined`. The `…OrFail` variants throw a
 * descriptive {@link Error}. List parsing skips lines it cannot interpret so
 * that one bad line never aborts the whole document.
 */
export class TodoTxtParser {
  /**
   * Creates a ready-to-use parser instance.
   *
   * @returns A new parser.
   */
  public static createInstance(): TodoTxtParser {
    return new TodoTxtParser();
  }

  /**
   * Parses a single todo.txt line into a {@link Task}.
   *
   * @param line - One line of todo.txt text (without trailing newline).
   * @returns The parsed task, or `undefined` if the line is blank.
   */
  public parseTask(line: string): Task | undefined {
    let rest = line.trim();
    if (rest === '') {
      return undefined;
    }

    const completed = COMPLETED_PATTERN.test(rest);
    if (completed) {
      rest = rest.replace(COMPLETED_PATTERN, '');
    }

    let priority: Priority | undefined;
    const priorityMatch = PRIORITY_PATTERN.exec(rest);
    if (priorityMatch !== null) {
      priority = priorityMatch[1] as Priority;
      rest = rest.slice(priorityMatch[0].length);
    }

    const firstDate = this.consumeLeadingDate(rest);
    rest = firstDate.rest;
    let secondDate: { value: DateString | undefined; rest: string } = {
      value: undefined,
      rest,
    };
    if (completed && firstDate.value !== undefined) {
      secondDate = this.consumeLeadingDate(rest);
      rest = secondDate.rest;
    }

    const completionDate = completed ? firstDate.value : undefined;
    const creationDate = completed ? secondDate.value : firstDate.value;

    const description = rest;

    return Task.fromProps({
      completed,
      priority,
      completionDate,
      creationDate,
      description,
      projects: this.extractTags(description, PROJECT_PREFIX),
      contexts: this.extractTags(description, CONTEXT_PREFIX),
      metadata: this.extractMetadata(description),
    });
  }

  /**
   * Parses a single todo.txt line into a {@link Task}, throwing on failure.
   *
   * @param line - One line of todo.txt text.
   * @returns The parsed task.
   * @throws {Error} If the line is blank and cannot become a task.
   */
  public parseTaskOrFail(line: string): Task {
    const task = this.parseTask(line);
    if (task === undefined) {
      throw new Error(`Failed to parse todo.txt line: "${line}"`);
    }
    return task;
  }

  /**
   * Serializes a single {@link Task} back into a todo.txt line.
   *
   * @param task - The task to serialize.
   * @returns The canonical todo.txt representation of the task.
   */
  public serializeTask(task: Task): string {
    const parts: string[] = [];
    if (task.completed) {
      parts.push('x');
    }
    if (task.priority !== undefined) {
      parts.push(`(${task.priority})`);
    }
    if (task.completionDate !== undefined) {
      parts.push(task.completionDate);
    }
    if (task.creationDate !== undefined) {
      parts.push(task.creationDate);
    }
    if (task.description !== '') {
      parts.push(task.description);
    }
    return parts.join(' ');
  }

  /**
   * Parses a full todo.txt document into a {@link TaskList}.
   *
   * @param text - The raw document content.
   * @returns A list of all successfully parsed tasks; blank lines are skipped.
   */
  public parseList(text: string): TaskList {
    const tasks: Task[] = [];
    for (const line of text.split(/\r?\n/)) {
      const task = this.parseTask(line);
      if (task !== undefined) {
        tasks.push(task);
      }
    }
    return new TaskList(tasks);
  }

  /**
   * Serializes a {@link TaskList} into a full todo.txt document.
   *
   * @param list - The task list to serialize.
   * @returns The raw document content, one task per line.
   */
  public serializeList(list: TaskList): string {
    return list.tasks.map((task) => this.serializeTask(task)).join('\n');
  }

  private consumeLeadingDate(input: string): { value: DateString | undefined; rest: string } {
    const match = DATE_PATTERN.exec(input);
    if (match === null) {
      return { value: undefined, rest: input };
    }
    return { value: match[1] as DateString, rest: input.slice(match[0].length) };
  }

  private extractTags(description: string, prefix: string): readonly string[] {
    const tags: string[] = [];
    for (const token of description.split(WHITESPACE)) {
      if (token.length > prefix.length && token.startsWith(prefix)) {
        const name = token.slice(prefix.length);
        if (!tags.includes(name)) {
          tags.push(name);
        }
      }
    }
    return tags;
  }

  private extractMetadata(description: string): ReadonlyMap<string, readonly string[]> {
    const metadata = new Map<string, string[]>();
    for (const token of description.split(WHITESPACE)) {
      if (token.startsWith(PROJECT_PREFIX) || token.startsWith(CONTEXT_PREFIX)) {
        continue;
      }
      const match = METADATA_PATTERN.exec(token);
      if (match === null) {
        continue;
      }
      const key = match[1];
      const value = match[2];
      const existing = metadata.get(key);
      if (existing === undefined) {
        metadata.set(key, [value]);
      } else {
        existing.push(value);
      }
    }
    return metadata;
  }
}
