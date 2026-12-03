import { ApiError } from './errors.js';

// raw: строка; результат: безопасное положительное целое либо null.
export function parsePositiveId(raw) {
  if (!/^[1-9]\d*$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : null;
}

// URLSearchParams -> { completed: boolean|null, priority: string|null, categoryId: number|null, q: string }.
export function parseFilters(searchParams) {
  const allowed = new Set(['completed', 'priority', 'categoryId', 'q']);
  const filters = { completed: null, priority: null, categoryId: null, q: '' };

  // Проверка на неизвестные и повторяющиеся параметры
  for (const key of searchParams.keys()) {
    if (!allowed.has(key)) {
      throw new ApiError(400, 'INVALID_QUERY', `Неизвестный параметр: ${key}.`);
    }
    if (searchParams.getAll(key).length > 1) {
      throw new ApiError(400, 'INVALID_QUERY', `Повторяющийся параметр: ${key}.`);
    }
  }

  const completed = searchParams.get('completed');
  if (completed !== null) {
    if (completed === 'true') filters.completed = true;
    else if (completed === 'false') filters.completed = false;
    else throw new ApiError(400, 'INVALID_QUERY', 'completed должен быть true или false.');
  }

  const priority = searchParams.get('priority');
  if (priority !== null) {
    if (['low', 'medium', 'high'].includes(priority)) filters.priority = priority;
    else throw new ApiError(400, 'INVALID_QUERY', 'priority должен быть low, medium или high.');
  }

  const categoryId = searchParams.get('categoryId');
  if (categoryId !== null) {
    const parsed = parsePositiveId(categoryId);
    if (parsed === null) throw new ApiError(400, 'INVALID_QUERY', 'categoryId должен быть положительным целым числом.');
    filters.categoryId = parsed;
  }

  const q = searchParams.get('q');
  if (q !== null) {
    const trimmed = q.trim();
    if (trimmed.length > 100) throw new ApiError(400, 'INVALID_QUERY', 'q не должен быть длиннее 100 символов.');
    filters.q = trimmed;
  }

  return filters;
}