(() => {
  'use strict';

  const STORAGE_KEY = 'todo_list_app_tasks_v1';

  const EMPTY_MESSAGES = {
    all: {
      title: 'No tasks yet',
      subtitle: 'Add a task above to start organizing your day.',
    },
    active: {
      title: 'All caught up',
      subtitle: 'There are no active tasks remaining right now.',
    },
    completed: {
      title: 'No completed tasks',
      subtitle: 'Check off a task to see it listed here.',
    },
  };

  /** @type {Array<{id: string, text: string, completed: boolean, createdAt: number}>} */
  let tasks = [];
  let currentFilter = 'all';

  const form = document.getElementById('todo-form');
  const taskInput = document.getElementById('task-input');
  const inputFeedback = document.getElementById('input-feedback');
  const taskList = document.getElementById('task-list');
  const taskListPanel = document.getElementById('task-list-panel');
  const emptyState = document.getElementById('empty-state');
  const emptyTitle = document.getElementById('empty-title');
  const emptySubtitle = document.getElementById('empty-subtitle');
  const taskSummary = document.getElementById('task-summary');
  const footerStatus = document.getElementById('footer-status');
  const clearCompletedBtn = document.getElementById('clear-completed-btn');
  const currentDateEl = document.getElementById('current-date');
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));
  const countAll = document.getElementById('count-all');
  const countActive = document.getElementById('count-active');
  const countCompleted = document.getElementById('count-completed');

  function formatCurrentDate() {
    const now = new Date();
    currentDateEl.setAttribute('datetime', now.toISOString().slice(0, 10));
    currentDateEl.textContent = now.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }

  function generateId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `task-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }

  function loadTasks() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter((item) => item && typeof item.text === 'string' && item.text.trim().length > 0)
        .map((item) => ({
          id: typeof item.id === 'string' ? item.id : generateId(),
          text: item.text.trim(),
          completed: Boolean(item.completed),
          createdAt: typeof item.createdAt === 'number' ? item.createdAt : Date.now(),
        }));
    } catch {
      footerStatus.textContent = 'Local storage unavailable — changes are session-only';
      return [];
    }
  }

  function saveTasks() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
      footerStatus.textContent = 'Saved automatically in browser';
    } catch {
      footerStatus.textContent = 'Could not save to browser storage';
    }
  }

  function setInputError(message) {
    inputFeedback.textContent = message;
    taskInput.classList.toggle('has-error', Boolean(message));
    if (message) {
      taskInput.setAttribute('aria-invalid', 'true');
    } else {
      taskInput.removeAttribute('aria-invalid');
    }
  }

  function getFilteredTasks() {
    if (currentFilter === 'active') {
      return tasks.filter((task) => !task.completed);
    }
    if (currentFilter === 'completed') {
      return tasks.filter((task) => task.completed);
    }
    return tasks;
  }

  function createDeleteIcon() {
    const svgNS = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('width', '16');
    svg.setAttribute('height', '16');
    svg.setAttribute('viewBox', '0 0 16 16');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('aria-hidden', 'true');

    const path = document.createElementNS(svgNS, 'path');
    path.setAttribute('d', 'M3.5 4.5H12.5M6 4.5V3.25C6 2.84 6.34 2.5 6.75 2.5H9.25C9.66 2.5 10 2.84 10 3.25V4.5M5 4.5L5.5 12.25C5.53 12.67 5.88 13 6.3 13H9.7C10.12 13 10.47 12.67 10.5 12.25L11 4.5');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '1.4');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    svg.appendChild(path);

    return svg;
  }

  function createTaskElement(task) {
    const li = document.createElement('li');
    li.className = 'task-item';
    li.dataset.id = task.id;
    if (task.completed) {
      li.classList.add('is-completed');
    }

    const label = document.createElement('label');
    label.className = 'task-label';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'task-checkbox';
    checkbox.checked = task.completed;
    checkbox.setAttribute('aria-label', `Mark "${task.text}" as ${task.completed ? 'active' : 'completed'}`);
    checkbox.addEventListener('change', () => toggleTask(task.id));

    const textSpan = document.createElement('span');
    textSpan.className = 'task-text';
    textSpan.textContent = task.text;

    label.appendChild(checkbox);
    label.appendChild(textSpan);

    const deleteBtn = document.createElement('button');
    deleteBtn.type = 'button';
    deleteBtn.className = 'delete-btn';
    deleteBtn.setAttribute('aria-label', `Delete "${task.text}"`);
    deleteBtn.title = 'Delete task';
    deleteBtn.appendChild(createDeleteIcon());
    deleteBtn.addEventListener('click', () => deleteTask(task.id, li));

    li.appendChild(label);
    li.appendChild(deleteBtn);

    return li;
  }

  function render() {
    const totalCount = tasks.length;
    const completedCount = tasks.filter((t) => t.completed).length;
    const activeCount = totalCount - completedCount;

    countAll.textContent = String(totalCount);
    countActive.textContent = String(activeCount);
    countCompleted.textContent = String(completedCount);

    if (totalCount === 0) {
      taskSummary.textContent = '0 tasks remaining';
    } else if (completedCount > 0) {
      taskSummary.textContent = `${activeCount} active · ${completedCount} completed`;
    } else {
      taskSummary.textContent = `${activeCount} ${activeCount === 1 ? 'task' : 'tasks'} remaining`;
    }

    clearCompletedBtn.hidden = completedCount === 0;
    if (completedCount > 0) {
      clearCompletedBtn.textContent = `Clear completed (${completedCount})`;
    }

    const activeTab = filterTabs.find((tab) => tab.dataset.filter === currentFilter);
    filterTabs.forEach((tab) => {
      const selected = tab.dataset.filter === currentFilter;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', String(selected));
    });
    if (activeTab) {
      taskListPanel.setAttribute('aria-labelledby', activeTab.id);
    }

    const filtered = getFilteredTasks();
    taskList.replaceChildren();

    if (filtered.length === 0) {
      const msg = EMPTY_MESSAGES[currentFilter];
      emptyTitle.textContent = msg.title;
      emptySubtitle.textContent = msg.subtitle;
      emptyState.hidden = false;
    } else {
      emptyState.hidden = true;
      const fragment = document.createDocumentFragment();
      filtered.forEach((task) => fragment.appendChild(createTaskElement(task)));
      taskList.appendChild(fragment);
    }
  }

  function addTask(rawText) {
    const text = rawText.trim();
    if (!text) {
      setInputError('Please enter a task before adding.');
      taskInput.focus();
      return;
    }

    setInputError('');
    tasks.unshift({
      id: generateId(),
      text,
      completed: false,
      createdAt: Date.now(),
    });
    saveTasks();
    render();
    taskInput.value = '';
    taskInput.focus();
  }

  function toggleTask(id) {
    const target = tasks.find((task) => task.id === id);
    if (!target) return;
    target.completed = !target.completed;
    saveTasks();
    render();
  }

  function deleteTask(id, element) {
    const remove = () => {
      tasks = tasks.filter((task) => task.id !== id);
      saveTasks();
      render();
    };

    if (element && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      element.classList.add('is-removing');
      window.setTimeout(remove, 150);
    } else {
      remove();
    }
  }

  function clearCompleted() {
    tasks = tasks.filter((task) => !task.completed);
    saveTasks();
    render();
  }

  function setFilter(nextFilter) {
    if (nextFilter === currentFilter) return;
    currentFilter = nextFilter;
    render();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    addTask(taskInput.value);
  });

  taskInput.addEventListener('input', () => {
    if (inputFeedback.textContent) {
      setInputError('');
    }
  });

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      setFilter(tab.dataset.filter);
    });
  });

  clearCompletedBtn.addEventListener('click', clearCompleted);

  formatCurrentDate();
  tasks = loadTasks();
  render();
})();
