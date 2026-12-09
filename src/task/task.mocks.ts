import { Task } from './task.js';
import type { Priority } from './task.types.js';

/**
 * Builds a {@link Task} fixture for tests with sensible defaults that can be
 * selectively overridden.
 *
 * @param overrides - Partial fields to override on the fixture.
 * @returns A task instance for use in tests.
 */
export const buildMockTask = (overrides?: {
  completed?: boolean;
  priority?: Priority;
  description?: string;
  projects?: readonly string[];
  contexts?: readonly string[];
}): Task =>
  Task.fromProps({
    completed: overrides?.completed ?? false,
    priority: overrides?.priority,
    description: overrides?.description ?? 'A task',
    projects: overrides?.projects ?? [],
    contexts: overrides?.contexts ?? [],
    metadata: new Map(),
  });
