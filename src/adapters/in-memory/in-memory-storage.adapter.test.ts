import { describe, expect, it, vi } from 'vitest';
import { InMemoryTodoTxtStorage } from './in-memory-storage.adapter.js';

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

  it('notifies a subscribed listener with the new content on write', async () => {
    const storage = InMemoryTodoTxtStorage.createInstance();
    const listener = vi.fn();
    storage.onChanged(listener);

    await storage.write('Buy milk');

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith('Buy milk');
  });

  it('notifies all subscribed listeners on write', async () => {
    const storage = InMemoryTodoTxtStorage.createInstance();
    const first = vi.fn();
    const second = vi.fn();
    storage.onChanged(first);
    storage.onChanged(second);

    await storage.write('Buy milk');

    expect(first).toHaveBeenCalledWith('Buy milk');
    expect(second).toHaveBeenCalledWith('Buy milk');
  });

  it('stops notifying a listener after it unsubscribes', async () => {
    const storage = InMemoryTodoTxtStorage.createInstance();
    const listener = vi.fn();
    const unsubscribe = storage.onChanged(listener);

    unsubscribe();
    await storage.write('Buy milk');

    expect(listener).not.toHaveBeenCalled();
  });

  it('keeps other listeners subscribed when one unsubscribes', async () => {
    const storage = InMemoryTodoTxtStorage.createInstance();
    const stays = vi.fn();
    const leaves = vi.fn();
    storage.onChanged(stays);
    const unsubscribe = storage.onChanged(leaves);

    unsubscribe();
    await storage.write('Buy milk');

    expect(stays).toHaveBeenCalledWith('Buy milk');
    expect(leaves).not.toHaveBeenCalled();
  });

  it('does not throw on write when no listener is subscribed', async () => {
    const storage = InMemoryTodoTxtStorage.createInstance();

    await expect(storage.write('Buy milk')).resolves.toBeUndefined();
  });

  it('tolerates calling the unsubscribe function more than once', async () => {
    const storage = InMemoryTodoTxtStorage.createInstance();
    const listener = vi.fn();
    const unsubscribe = storage.onChanged(listener);

    unsubscribe();
    unsubscribe();
    await storage.write('Buy milk');

    expect(listener).not.toHaveBeenCalled();
  });
});
