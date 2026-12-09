import { describe, expect, it } from 'vitest';
import { Task } from './task.js';
import type { TaskProps } from './task.types.js';

const baseProps: TaskProps = {
  completed: false,
  priority: 'B',
  creationDate: '2011-03-02',
  description: 'Call Mom',
  projects: ['family'],
  contexts: ['phone'],
  metadata: new Map([['due', ['2011-03-10']]]),
};

describe('Task', () => {
  describe('fromProps and getters', () => {
    it('exposes all properties through getters', () => {
      const task = Task.fromProps(baseProps);

      expect(task.completed).toBe(false);
      expect(task.priority).toBe('B');
      expect(task.completionDate).toBeUndefined();
      expect(task.creationDate).toBe('2011-03-02');
      expect(task.description).toBe('Call Mom');
      expect(task.projects).toEqual(['family']);
      expect(task.contexts).toEqual(['phone']);
      expect(task.metadata.get('due')).toEqual(['2011-03-10']);
    });
  });

  describe('immutable transformations', () => {
    it('withPriority returns a new task and leaves the original untouched', () => {
      const original = Task.fromProps(baseProps);
      const updated = original.withPriority('A');

      expect(updated.priority).toBe('A');
      expect(original.priority).toBe('B');
      expect(updated).not.toBe(original);
    });

    it('withoutPriority clears the priority', () => {
      const task = Task.fromProps(baseProps).withoutPriority();

      expect(task.priority).toBeUndefined();
    });

    it('complete marks the task done with a completion date', () => {
      const task = Task.fromProps(baseProps).complete('2011-03-05');

      expect(task.completed).toBe(true);
      expect(task.completionDate).toBe('2011-03-05');
    });

    it('reopen clears completion state and date', () => {
      const task = Task.fromProps(baseProps).complete('2011-03-05').reopen();

      expect(task.completed).toBe(false);
      expect(task.completionDate).toBeUndefined();
    });
  });
});
