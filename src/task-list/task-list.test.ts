import { describe, expect, it } from 'vitest';
import { TaskList } from './task-list.js';
import { buildMockTask } from '../task/task.mocks.js';

describe('TaskList', () => {
  const homeChore = buildMockTask({ projects: ['home'], contexts: ['weekend'], priority: 'A' });
  const workTask = buildMockTask({ projects: ['work'], contexts: ['office'], priority: 'B' });
  const doneTask = buildMockTask({ completed: true, projects: ['home'] });

  const list = new TaskList([homeChore, workTask, doneTask]);

  describe('construction', () => {
    it('empty creates a list with no tasks', () => {
      expect(TaskList.empty().size).toBe(0);
    });

    it('exposes tasks and size', () => {
      expect(list.size).toBe(3);
      expect(list.tasks).toHaveLength(3);
    });
  });

  describe('mutations', () => {
    it('add returns a new list with the task appended', () => {
      const extended = list.add(buildMockTask());

      expect(extended.size).toBe(4);
      expect(list.size).toBe(3);
    });
  });

  describe('queries', () => {
    it('filter keeps only matching tasks', () => {
      expect(list.filter((task) => task.priority === 'A').size).toBe(1);
    });

    it('byProject filters by project tag', () => {
      expect(list.byProject('home').size).toBe(2);
    });

    it('byContext filters by context tag', () => {
      expect(list.byContext('office').size).toBe(1);
    });

    it('byPriority filters by priority', () => {
      expect(list.byPriority('B').size).toBe(1);
    });

    it('completed returns only completed tasks', () => {
      expect(list.completed().size).toBe(1);
    });

    it('active returns only open tasks', () => {
      expect(list.active().size).toBe(2);
    });
  });
});
