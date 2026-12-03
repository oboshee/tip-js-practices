import { useState, useEffect, useRef, useCallback } from 'react';

export function useTaskData({ api, filters }) {
  const [snapshot, setSnapshot] = useState({ tasks: [], categories: [], meta: { total: 0 } });
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [mutationError, setMutationError] = useState(null);
  const [pending, setPending] = useState(false);
  const [revision, setRevision] = useState(0);

  const mutationControllerRef = useRef(null);
  const isMountedRef = useRef(false);

  // Деструктурируем фильтры для использования в зависимостях эффекта
  const { q, completed, priority, categoryId } = filters;

  // 1. Отслеживаем монтирование/размонтирование компонента
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      // При размонтировании отменяем текущую мутацию, если она есть
      if (mutationControllerRef.current) {
        mutationControllerRef.current.abort();
      }
    };
  }, []);

  // 2. Эффект загрузки данных
  useEffect(() => {
    let active = true;
    const controller = new AbortController();

    setStatus('loading');
    setError(null);

    api.loadInitialData({ q, completed, priority, categoryId }, { signal: controller.signal })
      .then((result) => {
        // Записываем результат, только если эффект актуален и компонент на экране
        if (active && isMountedRef.current) {
          setSnapshot(result);
          setStatus('ready');
        }
      })
      .catch((err) => {
        // Игнорируем отмененные запросы и устаревшие ответы
        if (active && isMountedRef.current && !controller.signal.aborted) {
          setError(err);
          setStatus('error');
        }
      });

    return () => {
      active = false;
      controller.abort(); // Отменяем запрос при смене фильтров или размонтировании
    };
  }, [api, q, completed, priority, categoryId, revision]);

  // 3. Метод для ручного обновления
  const refresh = useCallback(() => {
    setRevision((prev) => prev + 1);
  }, []);

  // 4. Общая функция для всех мутаций (POST, PATCH, DELETE)
  const mutate = useCallback(async (operation) => {
    // Блокировка, если компонент размонтирован или уже идет мутация
    if (!isMountedRef.current || mutationControllerRef.current) {
      return false;
    }

    const controller = new AbortController();
    mutationControllerRef.current = controller;

    setPending(true);
    setMutationError(null);

    try {
      await operation(controller.signal);
      if (!isMountedRef.current) return false;
      
      // Триггерим повторный GET после успеха
      setRevision((prev) => prev + 1);
      return true;
    } catch (err) {
      if (!isMountedRef.current || controller.signal.aborted) return false;
      setMutationError(err);
      return false;
    } finally {
      // Освобождаем блокировку, только если это был наш контроллер
      if (mutationControllerRef.current === controller) {
        mutationControllerRef.current = null;
        if (isMountedRef.current) {
          setPending(false);
        }
      }
    }
  }, []);

  // 5. Методы изменения данных
  const saveTask = useCallback((id, value) => {
    return mutate((signal) => {
      if (id === null || id === undefined) {
        return api.createTask(value, { signal });
      }
      return api.updateTask(id, value, { signal });
    });
  }, [api, mutate]);

  const toggleTask = useCallback((task) => {
    return mutate((signal) => api.setTaskCompleted(task.id, !task.completed, { signal }));
  }, [api, mutate]);

  const deleteTask = useCallback((id) => {
    return mutate((signal) => api.deleteTask(id, { signal }));
  }, [api, mutate]);

  const resetData = useCallback(() => {
    return mutate((signal) => api.resetDemoData({ signal }));
  }, [api, mutate]);

  return {
    snapshot,
    status,
    error,
    mutationError,
    pending,
    refresh,
    saveTask,
    toggleTask,
    deleteTask,
    resetData,
  };
}