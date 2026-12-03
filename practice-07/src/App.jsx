import { useState } from 'react';
import { tasks as initialTasks, categories } from './data.js';
import { createInitialFilters } from './variant.js';
import { selectTasks, getTaskStats, addTask, updateTask, toggleTask, removeTask } from './domain/task-service.js';
import TaskForm from './components/TaskForm.jsx';
import TaskFilters from './components/TaskFilters.jsx';
import TaskList from './components/TaskList.jsx';
import TaskStats from './components/TaskStats.jsx';

export default function App() {
  const [tasks, setTasks] = useState(() => initialTasks.map(task => ({ ...task })));
  const [filters, setFilters] = useState(createInitialFilters);
  const [editingId, setEditingId] = useState(null);

  const visibleTasks = selectTasks(tasks, filters);
  const stats = getTaskStats(tasks);
  const editingTask = editingId ? tasks.find(t => t.id === editingId) : null;

  const handleSave = (value) => {
    if (editingId) {
      if (!tasks.some(t => t.id === editingId)) return false;
      setTasks(prev => updateTask(prev, editingId, value));
      setEditingId(null);
      return true;
    } else {
      setTasks(prev => {
        const maxId = Math.max(0, ...prev.map(t => t.id));
        const nextId = maxId + 1;
        return addTask(prev, value, nextId);
      });
      return true;
    }
  };

  const handleToggle = (id) => setTasks(prev => toggleTask(prev, id));
  const handleEdit = (id) => setEditingId(id);
  
  const handleDelete = (id) => {
    if (window.confirm('Вы уверены, что хотите удалить задачу?')) {
      setTasks(prev => removeTask(prev, id));
      if (editingId === id) setEditingId(null);
    }
  };

  const handleCancel = () => setEditingId(null);

  return (
    <main>
      <h1>Задачи на React</h1>
      <p>ПР7: данные в памяти. Обновление страницы восстанавливает исходный набор.</p>
      <p role="status">
        В наборе {tasks.length} задач, категорий: {categories.length}. Найдено: {visibleTasks.length}.
      </p>
      
      <TaskStats stats={stats} />
      <TaskFilters filters={filters} categories={categories} onChange={setFilters} />
      
      <TaskForm 
        key={editingId ?? 'new'}
        categories={categories} 
        initialTask={editingTask}
        onSave={handleSave}
        onCancel={handleCancel}
      />
      
      <TaskList 
        tasks={visibleTasks} 
        categories={categories} 
        onToggle={handleToggle}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />
    </main>
  );
}