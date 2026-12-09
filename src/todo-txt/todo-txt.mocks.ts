import { mock } from 'vitest-mock-extended';
import type { TodoTxtStorage } from '../storage/index.js';

/**
 * Shared mock of the {@link TodoTxtStorage} port for service tests.
 * Reset it in a `beforeEach` to keep tests isolated.
 */
export const mockTodoTxtStorage = mock<TodoTxtStorage>();
