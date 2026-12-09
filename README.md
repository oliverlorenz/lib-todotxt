# lib-todotxt

A strictly-typed TypeScript library for parsing and generating
[todo.txt](https://github.com/todotxt/todo.txt) tasks, built on a hexagonal
(ports & adapters) architecture. The parsing core is dependency-free and fully
decoupled from storage, so the same domain logic works against an in-memory
store, the file system, or any future backend (e.g. Nextcloud/WebDAV).

## Installation

To install lib-todotxt, use npm:

```bash
npm install @oliverlorenz/lib-todotxt
```

## Usage

This package is ESM-only. Use `import`, not `require`.

### Parsing and serializing a single task

```ts
import { TodoTxtParser } from '@oliverlorenz/lib-todotxt';

const parser = TodoTxtParser.createInstance();

const task = parser.parseTaskOrFail('(A) 2011-03-02 Call Mom +family @phone due:2011-03-10');

task.priority; // 'A'
task.creationDate; // '2011-03-02'
task.projects; // ['family']
task.contexts; // ['phone']
task.metadata.get('due'); // ['2011-03-10']

parser.serializeTask(task); // '(A) 2011-03-02 Call Mom +family @phone due:2011-03-10'
```

`parseTask` returns `undefined` for a blank line instead of throwing;
`parseTaskOrFail` throws a descriptive `Error`.

### Working with a document via storage adapters

The `TodoTxtService` wires a storage adapter to the parser. The core ships the
in-memory adapter for tests and ephemeral use. For real files, install the
file-system adapter from
[`@oliverlorenz/lib-todotxt-filesystem-adapter`](https://github.com/oliverlorenz/lib-todotxt-filesystem-adapter):

```ts
import { TodoTxtService, InMemoryTodoTxtStorage } from '@oliverlorenz/lib-todotxt';
import { FileSystemTodoTxtStorage } from '@oliverlorenz/lib-todotxt-filesystem-adapter';

// In-memory (tests / ephemeral use)
const memoryService = TodoTxtService.createInstance(
  InMemoryTodoTxtStorage.createInstance('Buy milk @store\nx 2011-03-03 Pay bills'),
);

// File system
const fileService = TodoTxtService.createInstance(
  FileSystemTodoTxtStorage.createInstance('./todo.txt'),
);

const list = await fileService.load(); // TaskList | undefined (undefined if no document yet)
const guaranteed = await fileService.loadOrFail(); // TaskList, throws if no document

const open = guaranteed.active().byContext('store');

await fileService.save(open);
```

### Reacting to changes

Every storage adapter exposes `onChanged(listener)`. The listener fires for writes
made through the adapter and — where the adapter can observe it — for external
changes to the backing store. It returns an `Unsubscribe` function.

```ts
import { InMemoryTodoTxtStorage } from '@oliverlorenz/lib-todotxt';
import type { TodoTxtChangeListener } from '@oliverlorenz/lib-todotxt';

const storage = InMemoryTodoTxtStorage.createInstance();

const listener: TodoTxtChangeListener = (content) => {
  // content is the new raw text, or undefined if the document was removed
  console.log('todo.txt changed:', content);
};

const unsubscribe = storage.onChanged(listener);

await storage.write('Buy milk @store'); // listener fires with 'Buy milk @store'

unsubscribe(); // stop receiving notifications
```

### Immutable domain model

`Task` and `TaskList` are immutable. Every mutating operation returns a new
instance, leaving the original untouched.

```ts
import { Task } from '@oliverlorenz/lib-todotxt';

const original = Task.fromProps({
  completed: false,
  priority: 'B',
  description: 'Write docs +project',
  projects: ['project'],
  contexts: [],
  metadata: new Map(),
});

const done = original.complete('2011-03-05'); // new completed Task
original.completed; // still false
```

#### `TaskList` queries

```ts
list.active(); // only open tasks
list.completed(); // only completed tasks
list.byProject('project'); // tasks tagged +project
list.byContext('store'); // tasks tagged @store
list.byPriority('A'); // tasks with priority (A)
list.filter((task) => task.description.includes('milk'));
```

## Architecture

```text
core (domain + parser)   ── depends on ──▶   TodoTxtStorage (port)
                                                      ▲
                                          implemented by adapters
                                          (in-memory, file system, …)
```

- **Domain:** `Task`, `TaskList` — immutable, framework-agnostic.
- **Core:** `TodoTxtParser` — pure text ↔ domain conversion, no dependencies.
- **Port:** `TodoTxtStorage` — `read()` / `write()` of raw text, plus
  `onChanged()` to subscribe to content changes.
- **Adapters:** `InMemoryTodoTxtStorage` (shipped here). The file-system adapter
  lives in its own package,
  [`@oliverlorenz/lib-todotxt-filesystem-adapter`](https://github.com/oliverlorenz/lib-todotxt-filesystem-adapter),
  so the core stays free of I/O.
- **Application:** `TodoTxtService` — orchestrates the port and the parser.

To add a new backend (e.g. WebDAV), implement `TodoTxtStorage` in a separate
package and pass it to `TodoTxtService.createInstance(...)`; the core stays
unchanged.

## Supported todo.txt features

- Completion marker (leading `x`)
- Priorities `(A)`–`(Z)`
- Creation and completion dates (`YYYY-MM-DD`)
- Projects (`+project`)
- Contexts (`@context`)
- Arbitrary `key:value` metadata (repeated keys keep all values)

## Migrating to 4.0

Version 4.0 ships the package as ESM-only. The public API is unchanged.

- Use `import { TodoTxtParser } from '@oliverlorenz/lib-todotxt'`; `require()` of a CommonJS build is no longer supported.
- CommonJS code can load it with a dynamic `import()` (or `require()` on Node 22.12 or newer).
