import { beforeEach, describe, expect, it } from 'vitest';
import { mockReset } from 'vitest-mock-extended';

import { TodoTxtService } from './todo-txt.service.js';
import { mockTodoTxtStorage } from './todo-txt.mocks.js';
import { TaskList } from '../task-list/index.js';
import { buildMockTask } from '../task/task.mocks.js';

describe('TodoTxtService', () => {
  let service: TodoTxtService;

  beforeEach(() => {
    mockReset(mockTodoTxtStorage);
    service = TodoTxtService.createInstance(mockTodoTxtStorage);
  });

  describe('load', () => {
    it('parses the stored document into a task list', async () => {
      mockTodoTxtStorage.read.mockResolvedValue('Call Mom\nBuy milk');

      const list = await service.load();

      expect(list?.size).toBe(2);
    });

    it('returns undefined when no document exists', async () => {
      mockTodoTxtStorage.read.mockResolvedValue(undefined);

      await expect(service.load()).resolves.toBeUndefined();
    });
  });

  describe('loadOrFail', () => {
    it('returns the list when a document exists', async () => {
      mockTodoTxtStorage.read.mockResolvedValue('Call Mom');

      await expect(service.loadOrFail()).resolves.toBeInstanceOf(TaskList);
    });

    it('throws when no document exists', async () => {
      mockTodoTxtStorage.read.mockResolvedValue(undefined);

      await expect(service.loadOrFail()).rejects.toThrow('no document found');
    });
  });

  describe('save', () => {
    it('serializes the list and writes it to storage', async () => {
      const list = new TaskList([
        buildMockTask({ description: 'Call Mom +family' }),
        buildMockTask({ completed: true, description: 'Buy milk' }),
      ]);

      await service.save(list);

      expect(mockTodoTxtStorage.write).toHaveBeenCalledWith('Call Mom +family\nx Buy milk');
    });
  });
});
