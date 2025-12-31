
var TODOS_KEY = "todo_list_items_v1";
var THEME_KEY = "todo_theme_v1";

var listEl = document.getElementById("list");
var emptyEl = document.getElementById("emptyState");
var searchInput = document.getElementById("searchInput");
var filterSelect = document.getElementById("filterSelect");

var themeBtn = document.getElementById("themeBtn");
var themeIcon = document.getElementById("themeIcon");

var modal = document.getElementById("modal");
var addBtn = document.getElementById("addBtn");
var cancelBtn = document.getElementById("cancelBtn");
var applyBtn = document.getElementById("applyBtn");
var noteInput = document.getElementById("noteInput");

var todos = [];
var currentSearch = "";
var currentFilter = "all";
var editingId = null;

function makeId() {
  return String(Date.now()) + "_" + Math.random().toString(16).slice(2);
}

function saveTodos() {
  localStorage.setItem(TODOS_KEY, JSON.stringify(todos));
}

function loadTodos() {
  var raw = localStorage.getItem(TODOS_KEY);
  if (!raw) {
    todos = [];
    return;
  }
  try {
    var parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) todos = parsed;
    else todos = [];
  } catch (err) {
    todos = [];
  }
}

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
  drawThemeIcon(theme);
}

function getTheme() {
  return localStorage.getItem(THEME_KEY) || "light";
}

function drawThemeIcon(theme) {
  if (theme === "dark") {
    themeIcon.innerHTML =
      '<path d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z" stroke="currentColor" stroke-width="2"/>' +
      '<path d="M12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5 19 19M19 5l-1.5 1.5M6.5 17.5 5 19" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>';
  } else {
    themeIcon.innerHTML =
      '<path d="M21 13.2A7.8 7.8 0 0 1 10.8 3a6.8 6.8 0 1 0 10.2 10.2Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>';
  }
}

function openModal() {
  modal.classList.add("show");
  document.body.style.overflow = "hidden";
  setTimeout(function () {
    noteInput.focus();
  }, 0);
}

function closeModal() {
  modal.classList.remove("show");
  document.body.style.overflow = "";
  noteInput.value = "";
  editingId = null;
}

function escapeHtml(text) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function getVisibleTodos() {
  var q = currentSearch.trim().toLowerCase();

  var result = todos.filter(function (t) {
    if (currentFilter === "active") return !t.done;
    if (currentFilter === "done") return t.done;
    return true;
  });

  result = result.filter(function (t) {
    if (!q) return true;
    return t.text.toLowerCase().includes(q);
  });

  result.sort(function (a, b) {
    return b.createdAt - a.createdAt;
  });

  return result;
}

function render() {
  emptyEl.classList.toggle("show", todos.length === 0);

  var items = getVisibleTodos();

  if (todos.length > 0 && items.length === 0) {
    listEl.innerHTML =
      '<div style="text-align:center;color:var(--muted);padding:28px 8px;">No results...</div>';
    return;
  }

  var html = "";

  for (var i = 0; i < items.length; i++) {
    var t = items[i];
    html +=
      '<div class="item" data-id="' +
      t.id +
      '">' +
      '<label class="chk">' +
      '<input class="toggle" type="checkbox" ' +
      (t.done ? "checked" : "") +
      " />" +
      '<span class="box">' +
      '<svg viewBox="0 0 24 24" fill="none">' +
      '<path d="M20 7 10 17l-5-5" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      "</svg>" +
      "</span>" +
      "</label>" +
      '<div class="todo-text ' +
      (t.done ? "done" : "") +
      '">' +
      escapeHtml(t.text) +
      "</div>" +
      '<div class="actions">' +
      '<button class="edit" type="button" aria-label="Edit">' +
      '<svg viewBox="0 0 24 24" fill="none">' +
      '<path d="M12 20h9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
      "</svg>" +
      "</button>" +
      '<button class="del" type="button" aria-label="Delete">' +
      '<svg viewBox="0 0 24 24" fill="none">' +
      '<path d="M3 6h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M8 6V4h8v2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M19 6l-1 14H6L5 6" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>' +
      "</svg>" +
      "</button>" +
      "</div>" +
      "</div>";
  }

  listEl.innerHTML = html;
}

function addTodo(text) {
  todos.push({
    id: makeId(),
    text: text,
    done: false,
    createdAt: Date.now(),
  });
  saveTodos();
  render();
}

function deleteTodo(id) {
  todos = todos.filter(function (t) {
    return t.id !== id;
  });
  saveTodos();
  render();
}

function toggleTodo(id, done) {
  for (var i = 0; i < todos.length; i++) {
    if (todos[i].id === id) {
      todos[i].done = done;
      break;
    }
  }
  saveTodos();
  render();
}

function editTodo(id, newText) {
  for (var i = 0; i < todos.length; i++) {
    if (todos[i].id === id) {
      todos[i].text = newText;
      break;
    }
  }
  saveTodos();
  render();
}

searchInput.addEventListener("input", function (e) {
  currentSearch = e.target.value;
  render();
});

filterSelect.addEventListener("change", function (e) {
  currentFilter = e.target.value;
  render();
});

themeBtn.addEventListener("click", function () {
  var current = document.documentElement.getAttribute("data-theme") || "light";
  setTheme(current === "dark" ? "light" : "dark");
});

addBtn.addEventListener("click", function () {
  editingId = null;
  noteInput.value = "";
  openModal();
});

cancelBtn.addEventListener("click", closeModal);

applyBtn.addEventListener("click", function () {
  var text = noteInput.value.trim();
  if (!text) return;

  if (editingId) editTodo(editingId, text);
  else addTodo(text);

  closeModal();
});

noteInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    applyBtn.click();
  }
});

modal.addEventListener("click", function (e) {
  if (e.target === modal) closeModal();
});

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape" && modal.classList.contains("show")) closeModal();
});

listEl.addEventListener("click", function (e) {
  var item = e.target.closest(".item");
  if (!item) return;

  var id = item.getAttribute("data-id");

  if (e.target.closest("button.del")) {
    deleteTodo(id);
    return;
  }

  if (e.target.closest("button.edit")) {
    var found = todos.find(function (t) {
      return t.id === id;
    });
    if (!found) return;

    editingId = id;
    noteInput.value = found.text;
    openModal();
    return;
  }
});

listEl.addEventListener("change", function (e) {
  if (!e.target.classList.contains("toggle")) return;

  var item = e.target.closest(".item");
  if (!item) return;

  var id = item.getAttribute("data-id");
  toggleTodo(id, e.target.checked);
});

loadTodos();
setTheme(getTheme());
render();