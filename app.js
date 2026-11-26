const STORAGE_KEY = "today-todos";

const input = document.querySelector("#task-input");
const composer = document.querySelector("#composer");
const list = document.querySelector("#list");
const empty = document.querySelector("#empty");
const count = document.querySelector("#count");
const clearDone = document.querySelector("#clear-done");
const today = document.querySelector("#today");
const filters = document.querySelectorAll(".filter");

let todos = load();
let filter = "all";

today.textContent = new Intl.DateTimeFormat("zh-CN", {
  weekday: "long",
  month: "long",
  day: "numeric",
}).format(new Date());

composer.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) return;
  todos.unshift({ id: crypto.randomUUID(), text, done: false });
  input.value = "";
  save();
  render();
});

filters.forEach((button) => {
  button.addEventListener("click", () => {
    filter = button.dataset.filter;
    filters.forEach((item) => item.classList.toggle("is-active", item === button));
    render();
  });
});

clearDone.addEventListener("click", () => {
  todos = todos.filter((todo) => !todo.done);
  save();
  render();
});

list.addEventListener("click", (event) => {
  const item = event.target.closest(".item");
  if (!item) return;
  const todo = todos.find((entry) => entry.id === item.dataset.id);
  if (!todo) return;

  if (event.target.closest(".check")) {
    todo.done = !todo.done;
    save();
    render();
  }

  if (event.target.closest(".remove")) {
    todos = todos.filter((entry) => entry.id !== todo.id);
    save();
    render();
  }
});

list.addEventListener("dblclick", (event) => {
  const title = event.target.closest(".title");
  if (!title) return;
  const item = title.closest(".item");
  const todo = todos.find((entry) => entry.id === item.dataset.id);
  if (!todo) return;
  startEdit(item, todo);
});

function startEdit(item, todo) {
  const title = item.querySelector(".title");
  const editor = document.createElement("input");
  editor.className = "editor";
  editor.value = todo.text;
  editor.maxLength = 120;
  title.replaceWith(editor);
  editor.focus();
  editor.setSelectionRange(editor.value.length, editor.value.length);

  const finish = (commit) => {
    if (commit) {
      const text = editor.value.trim();
      if (text) todo.text = text;
    }
    save();
    render();
  };

  editor.addEventListener("keydown", (event) => {
    if (event.key === "Enter") finish(true);
    if (event.key === "Escape") finish(false);
  });
  editor.addEventListener("blur", () => finish(true));
}

function visibleTodos() {
  if (filter === "active") return todos.filter((todo) => !todo.done);
  if (filter === "done") return todos.filter((todo) => todo.done);
  return todos;
}

function render() {
  const shown = visibleTodos();
  const remaining = todos.filter((todo) => !todo.done).length;
  const done = todos.length - remaining;

  list.innerHTML = shown
    .map(
      (todo) => `
        <li class="item${todo.done ? " is-done" : ""}" data-id="${todo.id}">
          <button class="check" type="button" aria-label="${todo.done ? "标为未完成" : "标为已完成"}">✓</button>
          <button class="title" type="button">${escapeHtml(todo.text)}</button>
          <button class="remove" type="button" aria-label="删除">×</button>
        </li>
      `
    )
    .join("");

  empty.hidden = shown.length > 0;
  empty.textContent =
    todos.length === 0 ? "写下第一件事，今天就从这里开始。" : "这一栏是空的。";

  count.textContent =
    todos.length === 0
      ? "还没有待办"
      : remaining === 0
        ? "全部完成"
        : `还剩 ${remaining} 项`;

  clearDone.hidden = done === 0;
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!Array.isArray(saved)) return [];
    return saved.filter(
      (todo) => todo && typeof todo.id === "string" && typeof todo.text === "string"
    );
  } catch {
    return [];
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

render();
