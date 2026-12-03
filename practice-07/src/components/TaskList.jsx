import TaskItem from './TaskItem.jsx';

export default function TaskList({ tasks, categories, onToggle, onEdit, onDelete }) {
  return (
    <section aria-label="Список задач">
      <h2>Задачи (найдено: {tasks.length})</h2>
      
      {tasks.length === 0 ? (
        <p>Нет задач, удовлетворяющих условиям поиска или фильтрам.</p>
      ) : (
        <ul>
          {tasks.map(task => {
            const category = categories.find(c => c.id === task.categoryId);
            return (
              <TaskItem
                key={task.id}
                task={task}
                categoryName={category ? category.name : 'Неизвестно'}
                onToggle={onToggle}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            );
          })}
        </ul>
      )}
    </section>
  );
}