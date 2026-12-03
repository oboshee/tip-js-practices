export default function TaskItem({ task, categoryName, onToggle, onEdit, onDelete }) {
  const priorityMap = { low: 'Низкий', medium: 'Средний', high: 'Высокий' };
  
  return (
    <li>
      <div>
        <strong>{task.title}</strong> — {task.completed ? 'Выполнена' : 'В работе'}
        <br />
        <small>Приоритет: {priorityMap[task.priority]} | Категория: {categoryName}</small>
      </div>
      <div className="actions">
        <button type="button" onClick={() => onToggle(task.id)}>
          {task.completed ? 'Вернуть в работу' : 'Завершить'}
        </button>
        <button type="button" onClick={() => onEdit(task.id)}>Редактировать</button>
        <button type="button" onClick={() => onDelete(task.id)}>Удалить</button>
      </div>
    </li>
  );
}