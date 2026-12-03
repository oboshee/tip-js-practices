// Чистые функции: без React, DOM, сети, случайных значений и изменения аргументов.

export function validateTaskDraft(draft, categories) {
  const errors = {};
  let valid = true;

  // Валидация title
  const title = typeof draft.title === 'string' ? draft.title.trim() : '';
  if (!title || title.length > 100) {
    errors.title = 'Название должно содержать от 1 до 100 символов (без учета пробелов по краям).';
    valid = false;
  }

  // Валидация priority
  const validPriorities = ['low', 'medium', 'high'];
  if (!validPriorities.includes(draft.priority)) {
    errors.priority = 'Выберите корректный приоритет.';
    valid = false;
  }

  // Валидация categoryId
  const rawCatId = String(draft.categoryId ?? '').trim();
  const catId = Number(rawCatId);
  const isValidNum = rawCatId !== '' && !isNaN(catId) && Number.isInteger(catId) && catId > 0;
  const categoryExists = isValidNum && categories.some(c => c.id === catId);

  if (!categoryExists) {
    errors.categoryId = 'Выберите существующую категорию.';
    valid = false;
  }

  return {
    valid,
    value: { title, priority: draft.priority, categoryId: catId },
    errors,
  };
}

export function selectTasks(tasks, filters) {
  return tasks.filter(task => {
    // Поиск по названию (без учета регистра)
    if (filters.q && !task.title.toLowerCase().includes(filters.q.trim().toLowerCase())) {
      return false;
    }
    // Фильтр по статусу (строгое сравнение со строками 'true' или 'false')
    if (filters.completed === 'true' && !task.completed) return false;
    if (filters.completed === 'false' && task.completed) return false;
    
    // Фильтр по приоритету
    if (filters.priority && task.priority !== filters.priority) {
      return false;
    }
    // Фильтр по категории (categoryId в фильтрах — строка, в задаче — число)
    if (filters.categoryId && task.categoryId !== Number(filters.categoryId)) {
      return false;
    }
    return true;
  });
}

export function getTaskStats(tasks) {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  return { total, completed, active: total - completed };
}

export function addTask(tasks, value, id) {
  if (typeof id !== 'number' || !Number.isInteger(id) || id <= 0) {
    throw new Error('ID должен быть положительным целым числом.');
  }
  if (tasks.some(t => t.id === id)) {
    throw new Error('Задача с таким ID уже существует.');
  }
  return [...tasks, { id, ...value, completed: false }];
}

export function updateTask(tasks, id, value) {
  let changed = false;
  const nextTasks = tasks.map(task => {
    if (task.id === id) {
      changed = true;
      return { ...task, ...value }; // сохраняем id и completed
    }
    return task;
  });
  return changed ? nextTasks : tasks;
}

export function toggleTask(tasks, id) {
  let changed = false;
  const nextTasks = tasks.map(task => {
    if (task.id === id) {
      changed = true;
      return { ...task, completed: !task.completed };
    }
    return task;
  });
  return changed ? nextTasks : tasks;
}

export function removeTask(tasks, id) {
  const nextTasks = tasks.filter(task => task.id !== id);
  return nextTasks.length !== tasks.length ? nextTasks : tasks;
}