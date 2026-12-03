-- Q1: Все задачи с названием категории
SELECT t.id, t.title, t.completed, t.priority, c.name AS category_name
FROM public.tasks t
JOIN public.categories c ON t.category_id = c.id
ORDER BY t.id;

-- Q2: Невыполненные задачи высокого приоритета в категории 2
SELECT id, title, completed, priority, category_id
FROM public.tasks
WHERE NOT completed AND priority = 'high' AND category_id = 2
ORDER BY id;

-- Q3: Поиск ПРОВЕР в названии без учёта регистра
SELECT id, title, completed, priority, category_id
FROM public.tasks
WHERE title ILIKE '%ПРОВЕР%'
ORDER BY id;

-- Q4: Число задач в каждой категории, включая пустые
SELECT c.id, c.name, count(t.id) AS task_count
FROM public.categories c
LEFT JOIN public.tasks t ON c.id = t.category_id
GROUP BY c.id, c.name
ORDER BY c.id;

-- Q5: Число выполненных и невыполненных задач по категориям
SELECT c.id, c.name,
       count(t.id) FILTER (WHERE t.completed) AS completed_count,
       count(t.id) FILTER (WHERE NOT t.completed) AS active_count
FROM public.categories c
LEFT JOIN public.tasks t ON c.id = t.category_id
GROUP BY c.id, c.name
ORDER BY c.id;

-- Q6: Категории, у которых не менее 4 задач
SELECT c.id, c.name, count(t.id) AS task_count
FROM public.categories c
JOIN public.tasks t ON c.id = t.category_id
GROUP BY c.id, c.name
HAVING count(t.id) >= 4
ORDER BY c.id;

-- Q7: Задача id 4; category_id вывести как "categoryId"
SELECT id, title, completed, priority, category_id AS "categoryId"
FROM public.tasks
WHERE id = 4;