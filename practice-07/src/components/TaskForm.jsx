import { useState } from 'react';
import { validateTaskDraft } from '../domain/task-service.js';

export default function TaskForm({ categories, initialTask = null, onSave, onCancel }) {
  const [draft, setDraft] = useState(() => {
    if (initialTask) {
      return {
        title: initialTask.title,
        priority: initialTask.priority,
        categoryId: String(initialTask.categoryId),
      };
    }
    return {
      title: '',
      priority: 'medium',
      categoryId: categories.length > 0 ? String(categories[0].id) : '',
    };
  });

  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDraft(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const result = validateTaskDraft(draft, categories);
    
    if (!result.valid) {
      setErrors(result.errors);
      setSaveError('');
      return;
    }
    
    setErrors({});
    const success = onSave(result.value);
    
    if (success) {
      if (!initialTask) {
        setDraft({
          title: '',
          priority: 'medium',
          categoryId: categories.length > 0 ? String(categories[0].id) : '',
        });
      }
      setSaveError('');
    } else {
      setSaveError('Не удалось сохранить задачу.');
    }
  };

  return (
    <section aria-label="Форма задачи">
      <h2>{initialTask ? 'Редактировать задачу' : 'Новая задача'}</h2>
      <form onSubmit={handleSubmit} noValidate>
        <label htmlFor="task-title">Название</label>
        <input
          id="task-title" name="title" type="text"
          value={draft.title} onChange={handleChange}
          aria-invalid={!!errors.title}
          aria-describedby={errors.title ? "title-error" : undefined}
        />
        {errors.title && <span id="title-error" className="error">{errors.title}</span>}

        <label htmlFor="task-priority">Приоритет</label>
        <select
          id="task-priority" name="priority"
          value={draft.priority} onChange={handleChange}
          aria-invalid={!!errors.priority}
          aria-describedby={errors.priority ? "priority-error" : undefined}
        >
          <option value="low">Низкий</option>
          <option value="medium">Средний</option>
          <option value="high">Высокий</option>
        </select>
        {errors.priority && <span id="priority-error" className="error">{errors.priority}</span>}

        <label htmlFor="task-category">Категория</label>
        <select
          id="task-category" name="categoryId"
          value={draft.categoryId} onChange={handleChange}
          aria-invalid={!!errors.categoryId}
          aria-describedby={errors.categoryId ? "category-error" : undefined}
        >
          {categories.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        {errors.categoryId && <span id="category-error" className="error">{errors.categoryId}</span>}

        {saveError && <p role="alert" className="error">{saveError}</p>}

        <div className="actions" style={{ marginTop: '16px' }}>
          <button type="submit">Сохранить</button>
          <button type="button" onClick={onCancel}>Отмена</button>
        </div>
      </form>
    </section>
  );
}