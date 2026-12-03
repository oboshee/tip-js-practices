import { ApiError } from './errors.js';

export function validateTaskInput(value, { partial = false, categoryIds } = {}) {
  const errors = Object.create(null);
  let valid = true;

  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Тело запроса должно быть JSON-объектом.', { body: 'Ожидается объект.' });
  }

  const allowed = partial ? ['title', 'priority', 'categoryId', 'completed'] : ['title', 'priority', 'categoryId'];
  const keys = Object.keys(value);

  if (partial && keys.length === 0) {
    errors.body = 'Нужно передать хотя бы одно поле.';
    valid = false;
  }

  for (const key of keys) {
    if (!allowed.includes(key)) {
      errors[key] = 'Неизвестное поле.';
      valid = false;
    }
  }

  if (!partial) {
    for (const key of ['title', 'priority', 'categoryId']) {
      if (!Object.hasOwn(value, key)) {
        errors[key] = 'Обязательное поле.';
        valid = false;
      }
    }
  }

  const result = {};

  if (Object.hasOwn(value, 'title')) {
    if (typeof value.title !== 'string' || value.title.trim().length < 1 || value.title.trim().length > 100) {
      errors.title = 'Название должно содержать от 1 до 100 символов.';
      valid = false;
    } else {
      result.title = value.title.trim();
    }
  }

  if (Object.hasOwn(value, 'priority')) {
    if (!['low', 'medium', 'high'].includes(value.priority)) {
      errors.priority = 'Неверный приоритет.';
      valid = false;
    } else {
      result.priority = value.priority;
    }
  }

  if (Object.hasOwn(value, 'categoryId')) {
    if (!Number.isSafeInteger(value.categoryId) || value.categoryId <= 0 || !categoryIds.has(value.categoryId)) {
      errors.categoryId = 'Неизвестная категория.';
      valid = false;
    } else {
      result.categoryId = value.categoryId;
    }
  }

  if (partial && Object.hasOwn(value, 'completed')) {
    if (typeof value.completed !== 'boolean') {
      errors.completed = 'completed должен быть логическим значением.';
      valid = false;
    } else {
      result.completed = value.completed;
    }
  }

  if (!valid) {
    throw new ApiError(400, 'VALIDATION_ERROR', 'Данные не прошли проверку.', errors);
  }

  return result;
}