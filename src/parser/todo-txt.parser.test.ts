import { beforeEach, describe, expect, it } from 'vitest';
import { TodoTxtParser } from './todo-txt.parser.js';
import { Task } from '../task/index.js';
import { TaskList } from '../task-list/index.js';

describe('TodoTxtParser', () => {
  let parser: TodoTxtParser;

  beforeEach(() => {
    parser = TodoTxtParser.createInstance();
  });

  describe('parseTask (text → object)', () => {
    it('parses a plain description with no metadata', () => {
      const task = parser.parseTaskOrFail('Call Mom');

      expect(task.completed).toBe(false);
      expect(task.priority).toBeUndefined();
      expect(task.completionDate).toBeUndefined();
      expect(task.creationDate).toBeUndefined();
      expect(task.description).toBe('Call Mom');
      expect(task.projects).toEqual([]);
      expect(task.contexts).toEqual([]);
      expect(task.metadata.size).toBe(0);
    });

    it('parses a completed task with leading "x "', () => {
      const task = parser.parseTaskOrFail('x Clean the house');

      expect(task.completed).toBe(true);
      expect(task.description).toBe('Clean the house');
    });

    it('does not treat a leading "xylophone" as completed', () => {
      const task = parser.parseTaskOrFail('xylophone lessons');

      expect(task.completed).toBe(false);
      expect(task.description).toBe('xylophone lessons');
    });

    it('parses a priority "(A)" at the start', () => {
      const task = parser.parseTaskOrFail('(A) Thank Mom');

      expect(task.priority).toBe('A');
      expect(task.description).toBe('Thank Mom');
    });

    it('ignores a priority that is not at the start', () => {
      const task = parser.parseTaskOrFail('Really (B) high priority');

      expect(task.priority).toBeUndefined();
      expect(task.description).toBe('Really (B) high priority');
    });

    it('ignores a malformed priority like "(a)"', () => {
      const task = parser.parseTaskOrFail('(a) lowercase is not a priority');

      expect(task.priority).toBeUndefined();
      expect(task.description).toBe('(a) lowercase is not a priority');
    });

    it('parses creation date on an incomplete task', () => {
      const task = parser.parseTaskOrFail('2011-03-02 Document the project');

      expect(task.creationDate).toBe('2011-03-02');
      expect(task.completionDate).toBeUndefined();
      expect(task.description).toBe('Document the project');
    });

    it('parses priority followed by creation date', () => {
      const task = parser.parseTaskOrFail('(A) 2011-03-02 Call Mom');

      expect(task.priority).toBe('A');
      expect(task.creationDate).toBe('2011-03-02');
      expect(task.description).toBe('Call Mom');
    });

    it('keeps a second date as description text on an incomplete task', () => {
      const task = parser.parseTaskOrFail('2011-03-02 2011-03-01 weird');

      expect(task.creationDate).toBe('2011-03-02');
      expect(task.description).toBe('2011-03-01 weird');
    });

    it('parses completion date then creation date on a completed task', () => {
      const task = parser.parseTaskOrFail('x 2011-03-03 2011-03-02 Review docs');

      expect(task.completed).toBe(true);
      expect(task.completionDate).toBe('2011-03-03');
      expect(task.creationDate).toBe('2011-03-02');
      expect(task.description).toBe('Review docs');
    });

    it('treats a single date after "x" as the completion date', () => {
      const task = parser.parseTaskOrFail('x 2011-03-03 Review docs');

      expect(task.completionDate).toBe('2011-03-03');
      expect(task.creationDate).toBeUndefined();
    });

    it('parses a completed task that retains its priority', () => {
      const task = parser.parseTaskOrFail('x (A) 2011-03-03 2011-03-02 Pay bills');

      expect(task.completed).toBe(true);
      expect(task.priority).toBe('A');
      expect(task.completionDate).toBe('2011-03-03');
      expect(task.creationDate).toBe('2011-03-02');
    });

    it('extracts multiple +project tags', () => {
      const task = parser.parseTaskOrFail('Build +house and +garden today');

      expect(task.projects).toEqual(['house', 'garden']);
    });

    it('extracts multiple @context tags', () => {
      const task = parser.parseTaskOrFail('Call client @phone @work');

      expect(task.contexts).toEqual(['phone', 'work']);
    });

    it('deduplicates repeated project tags', () => {
      const task = parser.parseTaskOrFail('+home chores +home again');

      expect(task.projects).toEqual(['home']);
    });

    it('extracts key:value metadata pairs', () => {
      const task = parser.parseTaskOrFail('Submit report due:2011-03-05 priv:false');

      expect(task.metadata.get('due')).toEqual(['2011-03-05']);
      expect(task.metadata.get('priv')).toEqual(['false']);
    });

    it('preserves every value for repeated metadata keys', () => {
      const task = parser.parseTaskOrFail('Task tag:one tag:two');

      expect(task.metadata.get('tag')).toEqual(['one', 'two']);
    });

    it('does not treat project/context tokens as metadata', () => {
      const task = parser.parseTaskOrFail('Work +proj:scope @ctx:here');

      expect(task.metadata.size).toBe(0);
      expect(task.projects).toEqual(['proj:scope']);
      expect(task.contexts).toEqual(['ctx:here']);
    });

    it('keeps inline tokens inside the description', () => {
      const task = parser.parseTaskOrFail('Email +work @home due:2011-03-05');

      expect(task.description).toBe('Email +work @home due:2011-03-05');
    });

    it('returns undefined for an empty line', () => {
      expect(parser.parseTask('')).toBeUndefined();
    });

    it('returns undefined for a whitespace-only line', () => {
      expect(parser.parseTask('   \t  ')).toBeUndefined();
    });
  });

  describe('parseTaskOrFail', () => {
    it('returns a task for a valid line', () => {
      expect(parser.parseTaskOrFail('Do it')).toBeInstanceOf(Task);
    });

    it('throws a descriptive error for a blank line', () => {
      expect(() => parser.parseTaskOrFail('   ')).toThrow('Failed to parse todo.txt line');
    });
  });

  describe('serializeTask (object → text)', () => {
    it('serializes a plain task', () => {
      const task = Task.fromProps({
        completed: false,
        description: 'Call Mom',
        projects: [],
        contexts: [],
        metadata: new Map(),
      });

      expect(parser.serializeTask(task)).toBe('Call Mom');
    });

    it('prefixes "x" for completed tasks', () => {
      const task = Task.fromProps({
        completed: true,
        completionDate: '2011-03-03',
        creationDate: '2011-03-02',
        description: 'Done',
        projects: [],
        contexts: [],
        metadata: new Map(),
      });

      expect(parser.serializeTask(task)).toBe('x 2011-03-03 2011-03-02 Done');
    });

    it('renders priority as "(A)"', () => {
      const task = Task.fromProps({
        completed: false,
        priority: 'A',
        description: 'Thank Mom',
        projects: [],
        contexts: [],
        metadata: new Map(),
      });

      expect(parser.serializeTask(task)).toBe('(A) Thank Mom');
    });
  });

  describe('round-trip', () => {
    it.each([
      'Call Mom',
      '(A) Thank Mom +family @phone',
      '2011-03-02 Document +project',
      '(B) 2011-03-02 Plan +work @office due:2011-03-10',
      'x 2011-03-03 2011-03-02 Review +docs @desk',
      'x (A) 2011-03-03 2011-03-02 Pay +bills',
    ])('parse → serialize is stable for "%s"', (line) => {
      const task = parser.parseTaskOrFail(line);

      expect(parser.serializeTask(task)).toBe(line);
    });
  });

  describe('parseList', () => {
    it('parses each line into a task', () => {
      const list = parser.parseList('First task\nSecond task');

      expect(list.size).toBe(2);
    });

    it('skips blank lines', () => {
      const list = parser.parseList('First\n\n  \nSecond');

      expect(list.size).toBe(2);
    });

    it('handles CRLF line endings', () => {
      const list = parser.parseList('First\r\nSecond');

      expect(list.size).toBe(2);
    });

    it('returns an empty list for empty input', () => {
      expect(parser.parseList('')).toBeInstanceOf(TaskList);
      expect(parser.parseList('').size).toBe(0);
    });
  });

  describe('serializeList', () => {
    it('serializes every task on its own line', () => {
      const list = parser.parseList('First\nSecond');

      expect(parser.serializeList(list)).toBe('First\nSecond');
    });

    it('round-trips a multi-line document', () => {
      const document = '(A) Plan +work\nx 2011-03-03 2011-03-02 Ship @release\nBuy milk @store';

      expect(parser.serializeList(parser.parseList(document))).toBe(document);
    });
  });
});
