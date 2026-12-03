import assert from 'node:assert/strict';
import test from 'node:test';
import { ApiError } from '../../src/errors.js';
import { validateTaskInput } from '../../src/task-validation.js';
import { parseFilters, parsePositiveId } from '../../src/validation.js';

const categories = new Set([1, 2, 3]);

test('parsePositiveId принимает диапазон integer PostgreSQL', () => {
  assert.equal(parsePositiveId('1'), 1);
  assert.equal(parsePositiveId('2147483647'), 2147483647);
});

test('parsePositiveId отклоняет неоднозначные и недопустимые значения', () => {
  for (const value of ['0', '-1', '+1', '01', '1.0', ' 1', '2147483648', 'abc']) {
    assert.equal(parsePositiveId(value), null, value);
  }
});

test('parseFilters разбирает полный набор фильтров', () => {
  const params = new URLSearchParams({
    completed: 'false',
    priority: 'high',
    categoryId: '2',
    q: '  ПРОВЕР  ',
  });
  assert.deepEqual(parseFilters(params), {
    completed: false,
    priority: 'high',
    categoryId: 2,
    q: 'ПРОВЕР',
  });
});

test('parseFilters возвращает нейтральные значения без query', () => {
  assert.deepEqual(parseFilters(new URLSearchParams()), {
    completed: null,
    priority: null,
    categoryId: null,
    q: '',
  });
});

test('parseFilters отклоняет неизвестный и повторённый параметр', () => {
  assert.throws(
    () => parseFilters(new URLSearchParams('page=1')),
    (error) => error instanceof ApiError && error.code === 'INVALID_QUERY',
  );
  assert.throws(
    () => parseFilters(new URLSearchParams('q=a&q=b')),
    (error) => error instanceof ApiError && error.code === 'INVALID_QUERY',
  );
});

test('validateTaskInput нормализует POST без изменения исходного объекта', () => {
  const source = { title: '  Новая задача  ', priority: 'medium', categoryId: 2 };
  const result = validateTaskInput(source, { categoryIds: categories });
  assert.deepEqual(result, { title: 'Новая задача', priority: 'medium', categoryId: 2 });
  assert.equal(source.title, '  Новая задача  ');
  assert.notEqual(result, source);
});

test('validateTaskInput сохраняет false при частичном обновлении', () => {
  assert.deepEqual(
    validateTaskInput({ completed: false }, { partial: true, categoryIds: categories }),
    { completed: false },
  );
});

test('validateTaskInput отклоняет не-объект, массив и null', () => {
  const opts = { categoryIds: categories };
  assert.throws(() => validateTaskInput(null, opts), /JSON-объектом/);
  assert.throws(() => validateTaskInput([], opts), /JSON-объектом/);
  assert.throws(() => validateTaskInput('string', opts), /JSON-объектом/);
  assert.throws(() => validateTaskInput(123, opts), /JSON-объектом/);
});

test('validateTaskInput сообщает обязательные и неизвестные поля POST', () => {
  assert.throws(
    () => validateTaskInput({}, { categoryIds: categories }),
    (err) => {
      assert.equal(err.details.title, 'Поле обязательно.');
      assert.equal(err.details.priority, 'Поле обязательно.');
      assert.equal(err.details.categoryId, 'Поле обязательно.');
      return true;
    },
  );
  assert.throws(
    () =>
      validateTaskInput(
        { title: 'A', priority: 'low', categoryId: 1, role: 'x' },
        { categoryIds: categories },
      ),
    (err) => {
      assert.equal(err.details.role, 'Неизвестное или запрещённое поле.');
      return true;
    },
  );
});

test('validateTaskInput отклоняет пустой PATCH и несуществующую категорию', () => {
  assert.throws(
    () => validateTaskInput({}, { partial: true, categoryIds: categories }),
    (err) => {
      assert.equal(err.details.body, 'Нужно передать хотя бы одно изменяемое поле.');
      return true;
    },
  );
  assert.throws(
    () => validateTaskInput({ categoryId: 99 }, { partial: true, categoryIds: categories }),
    (err) => {
      assert.equal(err.details.categoryId, 'Категория не найдена.');
      return true;
    },
  );
});

test('validateTaskInput проверяет границы title, priority и тип completed', () => {
  const base = { title: 'A', priority: 'low', categoryId: 1 };
  const opts = { categoryIds: categories };

  const checkError = (input, key, expectedMsg, isPartial = false) => {
    assert.throws(
      () => validateTaskInput(input, { ...opts, partial: isPartial }),
      (err) => {
        assert.equal(err.details[key], expectedMsg);
        return true;
      },
    );
  };

  checkError(
    { ...base, title: '  ' },
    'title',
    'Длина названия после trim должна быть от 1 до 100.',
  );
  checkError(
    { ...base, title: 'x'.repeat(101) },
    'title',
    'Длина названия после trim должна быть от 1 до 100.',
  );
  checkError({ ...base, title: 123 }, 'title', 'Название должно быть строкой.');
  checkError(
    { ...base, priority: 'urgent' },
    'priority',
    'Приоритет должен быть low, medium или high.',
  );
  checkError({ ...base, priority: 1 }, 'priority', 'Приоритет должен быть low, medium или high.');
  checkError({ ...base, completed: 'true' }, 'completed', 'Статус должен быть boolean.', true);
});
