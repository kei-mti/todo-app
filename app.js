'use strict';

const STORAGE_KEY = 'todo-app-data';

const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const prioritySelect = document.getElementById('priority-select');
const todoList = document.getElementById('todo-list');
const todoCount = document.getElementById('todo-count');
const clearCompletedBtn = document.getElementById('clear-completed');
const todoFooter = document.getElementById('todo-footer');
const filterBtns = document.querySelectorAll('.filter-btn');

let todos = loadTodos();
let currentFilter = 'all';

const PRIORITY_LABELS = { high: '高', medium: '中', low: '低' };

// --- Storage ---

function loadTodos() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function saveTodos() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

// --- CRUD ---

function addTodo(text, priority) {
  todos.push({
    id: crypto.randomUUID(),
    text: text.trim(),
    completed: false,
    priority,
    createdAt: Date.now(),
  });
  saveTodos();
  render();
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    render();
  }
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  saveTodos();
  render();
}

function updateTodoText(id, newText) {
  const todo = todos.find(t => t.id === id);
  if (todo && newText.trim()) {
    todo.text = newText.trim();
    saveTodos();
    render();
  }
}

function clearCompleted() {
  todos = todos.filter(t => !t.completed);
  saveTodos();
  render();
}

// --- Filtering ---

function getFilteredTodos() {
  switch (currentFilter) {
    case 'active':
      return todos.filter(t => !t.completed);
    case 'completed':
      return todos.filter(t => t.completed);
    default:
      return todos;
  }
}

// --- Rendering ---

function createTodoElement(todo) {
  const li = document.createElement('li');
  li.className = `todo-item${todo.completed ? ' completed' : ''}`;
  li.dataset.id = todo.id;

  // Checkbox
  const checkbox = document.createElement('div');
  checkbox.className = 'todo-checkbox';
  checkbox.addEventListener('click', () => toggleTodo(todo.id));

  // Priority badge
  const badge = document.createElement('span');
  badge.className = `priority-badge priority-${todo.priority}`;
  badge.textContent = PRIORITY_LABELS[todo.priority];

  // Text
  const text = document.createElement('span');
  text.className = 'todo-text';
  text.textContent = todo.text;
  text.addEventListener('dblclick', () => startEditing(li, todo));

  // Actions
  const actions = document.createElement('div');
  actions.className = 'todo-actions';

  const editBtn = document.createElement('button');
  editBtn.className = 'btn-icon btn-edit';
  editBtn.textContent = '\u270F';
  editBtn.title = '編集';
  editBtn.addEventListener('click', () => startEditing(li, todo));

  const deleteBtn = document.createElement('button');
  deleteBtn.className = 'btn-icon btn-delete';
  deleteBtn.textContent = '\u2715';
  deleteBtn.title = '削除';
  deleteBtn.addEventListener('click', () => deleteTodo(todo.id));

  actions.append(editBtn, deleteBtn);
  li.append(checkbox, badge, text, actions);

  return li;
}

function startEditing(li, todo) {
  const textSpan = li.querySelector('.todo-text');
  if (!textSpan) return;

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'todo-edit-input';
  input.value = todo.text;

  const finishEdit = () => {
    if (input.value.trim()) {
      updateTodoText(todo.id, input.value);
    } else {
      render();
    }
  };

  input.addEventListener('blur', finishEdit);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') input.blur();
    if (e.key === 'Escape') {
      input.value = todo.text;
      input.blur();
    }
  });

  textSpan.replaceWith(input);
  input.focus();
  input.select();
}

function render() {
  const filtered = getFilteredTodos();

  todoList.innerHTML = '';

  if (filtered.length === 0) {
    const empty = document.createElement('li');
    empty.className = 'empty-state';
    const messages = {
      all: 'タスクがありません。新しいタスクを追加しましょう！',
      active: '未完了のタスクはありません。',
      completed: '完了済みのタスクはありません。',
    };
    empty.textContent = messages[currentFilter];
    todoList.appendChild(empty);
  } else {
    filtered.forEach(todo => {
      todoList.appendChild(createTodoElement(todo));
    });
  }

  // Footer
  const activeCount = todos.filter(t => !t.completed).length;
  const completedCount = todos.filter(t => t.completed).length;
  todoCount.textContent = `残り ${activeCount} 件`;
  clearCompletedBtn.style.display = completedCount > 0 ? '' : 'none';
  todoFooter.style.display = todos.length > 0 ? '' : 'none';
}

// --- Event Listeners ---

todoForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const text = todoInput.value.trim();
  if (!text) return;
  addTodo(text, prioritySelect.value);
  todoInput.value = '';
  todoInput.focus();
});

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    render();
  });
});

clearCompletedBtn.addEventListener('click', clearCompleted);

// --- Init ---
render();
