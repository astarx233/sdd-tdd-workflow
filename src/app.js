import { addTask, filterTasks, getTaskStats, toggleTask } from "./store.js";

const form = document.querySelector("#task-form");
const taskTitleInput = document.querySelector("#task-title");
const taskCategoryInput = document.querySelector("#task-category");
const taskList = document.querySelector("#task-list");
const stats = document.querySelector("#stats");
const searchInput = document.querySelector("#task-search");
const filterButtons = Array.from(document.querySelectorAll(".filter-btn"));

const state = {
  tasks: [
    {
      id: "task_1",
      title: "Write product spec",
      category: "Product",
      done: true,
      createdAt: "2026-01-05T11:00:00.000Z"
    },
    {
      id: "task_2",
      title: "Build first UI version",
      category: "Engineering",
      done: false,
      createdAt: "2026-01-06T11:00:00.000Z"
    },
    {
      id: "task_3",
      title: "Run user interview",
      category: "Research",
      done: false,
      createdAt: "2026-01-07T11:00:00.000Z"
    }
  ],
  filters: {
    status: "all",
    query: ""
  }
};

function renderStats() {
  const summary = getTaskStats(state.tasks);
  stats.innerHTML = `
    <article class="stat-card">
      <span>Total</span>
      <strong>${summary.total}</strong>
    </article>
    <article class="stat-card">
      <span>Active</span>
      <strong>${summary.active}</strong>
    </article>
    <article class="stat-card">
      <span>Done</span>
      <strong>${summary.completed}</strong>
    </article>
    <article class="stat-card">
      <span>Completion</span>
      <strong>${summary.completionRate}%</strong>
    </article>
  `;
}

function renderTaskList() {
  const visibleTasks = filterTasks(state.tasks, state.filters);

  if (!visibleTasks.length) {
    taskList.innerHTML = `<li class="task-empty">No matching tasks.</li>`;
    return;
  }

  taskList.innerHTML = visibleTasks
    .map(
      (task) => `
      <li class="task-item ${task.done ? "is-done" : ""}">
        <label>
          <input type="checkbox" data-task-id="${task.id}" ${task.done ? "checked" : ""} />
          <span class="task-title">${task.title}</span>
        </label>
        <span class="task-chip">${task.category}</span>
      </li>
    `
    )
    .join("");
}

function render() {
  renderStats();
  renderTaskList();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  state.tasks = addTask(state.tasks, taskTitleInput.value, taskCategoryInput.value);
  form.reset();
  taskTitleInput.focus();
  render();
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    state.filters.status = button.dataset.status;
    renderTaskList();
  });
});

searchInput.addEventListener("input", (event) => {
  state.filters.query = event.target.value;
  renderTaskList();
});

taskList.addEventListener("change", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) return;
  if (target.type !== "checkbox") return;

  const taskId = target.dataset.taskId;
  if (!taskId) return;

  state.tasks = toggleTask(state.tasks, taskId);
  render();
});

render();
