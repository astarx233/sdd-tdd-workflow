import test from "node:test";
import assert from "node:assert/strict";

import { addTask, createTask, filterTasks, getTaskStats, toggleTask } from "../src/store.js";

test("createTask trims title and applies category", () => {
  const task = createTask("  Demo task  ", "Design");
  assert.equal(task.title, "Demo task");
  assert.equal(task.category, "Design");
  assert.equal(task.done, false);
  assert.ok(task.id.startsWith("task_"));
});

test("createTask throws on blank title", () => {
  assert.throws(() => createTask("   "), /required/);
});

test("addTask prepends task", () => {
  const seed = [{ id: "a", title: "Older", category: "General", done: false }];
  const next = addTask(seed, "New");
  assert.equal(next.length, 2);
  assert.equal(next[0].title, "New");
  assert.equal(next[1].id, "a");
});

test("toggleTask flips done value only for matching id", () => {
  const seed = [
    { id: "a", title: "One", category: "General", done: false },
    { id: "b", title: "Two", category: "General", done: true }
  ];

  const next = toggleTask(seed, "a");

  assert.equal(next[0].done, true);
  assert.equal(next[1].done, true);
  assert.equal(seed[0].done, false);
});

test("filterTasks supports status and query", () => {
  const tasks = [
    { id: "1", title: "Write docs", category: "Product", done: false },
    { id: "2", title: "Ship release", category: "Engineering", done: true },
    { id: "3", title: "Review demo", category: "Design", done: false }
  ];

  const activeWithQuery = filterTasks(tasks, { status: "active", query: "demo" });

  assert.equal(activeWithQuery.length, 1);
  assert.equal(activeWithQuery[0].id, "3");
});

test("getTaskStats returns accurate summary", () => {
  const summary = getTaskStats([
    { id: "1", title: "A", category: "General", done: true },
    { id: "2", title: "B", category: "General", done: false },
    { id: "3", title: "C", category: "General", done: true }
  ]);

  assert.deepEqual(summary, {
    total: 3,
    completed: 2,
    active: 1,
    completionRate: 67
  });
});
