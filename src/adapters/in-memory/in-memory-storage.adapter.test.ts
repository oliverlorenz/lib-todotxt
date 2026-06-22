import { InMemoryTodoTxtStorage } from './in-memory-storage.adapter';

describe('InMemoryTodoTxtStorage', () => {
  it('returns undefined when created empty', async () => {
    const storage = InMemoryTodoTxtStorage.createInstance();

    await expect(storage.read()).resolves.toBeUndefined();
  });

  it('returns the initial content when provided', async () => {
    const storage = InMemoryTodoTxtStorage.createInstance('Call Mom');

    await expect(storage.read()).resolves.toBe('Call Mom');
  });

  it('persists written content for subsequent reads', async () => {
    const storage = InMemoryTodoTxtStorage.createInstance();

    await storage.write('Buy milk');

    await expect(storage.read()).resolves.toBe('Buy milk');
  });

  it('overwrites previous content on write', async () => {
    const storage = InMemoryTodoTxtStorage.createInstance('old');

    await storage.write('new');

    await expect(storage.read()).resolves.toBe('new');
  });
});
