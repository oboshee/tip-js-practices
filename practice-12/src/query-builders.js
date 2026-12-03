import { ApiError } from './errors.js';

export const taskColumns = `
  id,
  title,
  completed,
  priority,
  category_id AS "categoryId"`;

// В LIKE/ILIKE символы %, _ и \ имеют специальный смысл. API ПР10 выполнял
// буквальный поиск подстроки, поэтому перед добавлением % их нужно экранировать.
export function escapeLikePattern(value) {
  return value.replace(/[\\%_]/g, '\\$&');
}

export function buildListTasksQuery(filters) {
  const values = [];
  const conditions = [];

  if (filters.completed !== null) {
    values.push(filters.completed);
    conditions.push(`completed = $${values.length}`);
  }

  if (filters.priority !== null) {
    values.push(filters.priority);
    conditions.push(`priority = $${values.length}`);
  }

  if (filters.categoryId !== null) {
    values.push(filters.categoryId);
    conditions.push(`category_id = $${values.length}`);
  }

  if (filters.q) {
    values.push(`%${escapeLikePattern(filters.q)}%`);
    conditions.push(`title ILIKE $${values.length} ESCAPE '\\'`);
  }

  let query = `SELECT ${taskColumns} FROM public.tasks`;
  if (conditions.length > 0) {
    query += ` WHERE ${conditions.join(' AND ')}`;
  }
  query += ` ORDER BY id`;

  return { text: query, values };
}

export function buildUpdateTaskQuery(id, changes) {
  const allowedFields = ['title', 'completed', 'priority', 'categoryId'];
  const sets = [];
  const values = [];

  for (const field of allowedFields) {
    if (Object.hasOwn(changes, field)) {
      values.push(changes[field]);
      const column = field === 'categoryId' ? 'category_id' : field;
      sets.push(`${column} = $${values.length}`);
    }
  }

  if (sets.length === 0) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Нет полей для обновления.');
  }

  // id всегда последний параметр
  values.push(id);
  const idPlaceholder = `$${values.length}`;

  const query = `
    UPDATE public.tasks 
    SET ${sets.join(', ')} 
    WHERE id = ${idPlaceholder} 
    RETURNING ${taskColumns}`;

  return { text: query, values };
}