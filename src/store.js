const categories = ["Product", "Engineering", "Design", "Research", "General"];

function randomId() {
  return `task_${Math.random().toString(36).slice(2, 10)}`;
}

export function createTask(title, category = "General") {
  const safeTitle = `${title ?? ""}`.trim();
  const safeCategory = categories.includes(category) ? category : "General";

  if (!safeTitle) {
    throw new Error("Task title is required");
  }

  return {
    id: randomId(),
    title: safeTitle,
    category: safeCategory,
    done: false,
    createdAt: new Date().toISOString()
  };
}

export function addTask(tasks, title, category = "General") {
  return [createTask(title, category), ...tasks];
}

export function toggleTask(tasks, taskId) {
  return tasks.map((task) => {
    if (task.id !== taskId) return task;
    return { ...task, done: !task.done };
  });
}

export function filterTasks(tasks, { status = "all", query = "", category = "all" } = {}) {
  const normalizedQuery = query.trim().toLowerCase();

  return tasks.filter((task) => {
    const matchesStatus =
      status === "all" ||
      (status === "done" && task.done) ||
      (status === "active" && !task.done);

    const matchesCategory = category === "all" || task.category === category;

    const matchesQuery =
      normalizedQuery.length === 0 || task.title.toLowerCase().includes(normalizedQuery);

    return matchesStatus && matchesCategory && matchesQuery;
  });
}

export function getTaskStats(tasks) {
  const completed = tasks.filter((task) => task.done).length;
  const total = tasks.length;
  const active = total - completed;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  return { total, completed, active, completionRate };
}

export function getCategories() {
  return categories.slice();
}
