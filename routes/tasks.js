const express = require('express');
const router = express.Router();


const tasks = [];
let nextId = 1;
const ALLOWED_STATUSES = ['To Do', 'In Progress', 'Completed'];

function findTaskById(id) {
  return tasks.find(t => t.id === id);
}

router.get('/', (req, res) => {
  let result = [...tasks];
  const { status, search, sortBy, sortOrder } = req.query;

  if (status) result = result.filter(t => t.status.toLowerCase() === status.toLowerCase());
  if (search) {
    const q = search.toLowerCase();
    result = result.filter(t =>
      (t.title && t.title.toLowerCase().includes(q)) ||
      (t.description && t.description.toLowerCase().includes(q))
    );
  }
  if (sortBy) {
    const order = sortOrder === 'desc' ? -1 : 1;
    result.sort((a, b) => {
      const av = a[sortBy] ?? '';
      const bv = b[sortBy] ?? '';
      if (typeof av === 'string') return av.localeCompare(bv) * order;
      return (av - bv) * order;
    });
  }

  res.json(result);
});

router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const task = findTaskById(id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

router.post('/', (req, res) => {
  const { title, description = '', status } = req.body;
  if (!title || title.trim() === '') return res.status(400).json({ error: 'Title is required' });
  const taskStatus = ALLOWED_STATUSES.includes(status) ? status : 'To Do';
  const newTask = { id: nextId++, title: title.trim(), description, status: taskStatus };
  tasks.push(newTask);
  res.status(201).json(newTask);
});

router.put('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Task not found' });

  const { title, description = '', status } = req.body;
  if (!title || title.trim() === '') return res.status(400).json({ error: 'Title is required' });
  if (status && !ALLOWED_STATUSES.includes(status)) return res.status(400).json({ error: `Status must be one of: ${ALLOWED_STATUSES.join(', ')}` });

  tasks[idx] = { id, title: title.trim(), description, status: status || 'To Do' };
  res.json(tasks[idx]);
});

router.patch('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const task = findTaskById(id);
  if (!task) return res.status(404).json({ error: 'Task not found' });

  const { title, description, status } = req.body;

  if (title !== undefined) {
    if (!title.trim()) return res.status(400).json({ error: 'Title must be non-empty' });
    task.title = title.trim();
  }
  if (description !== undefined) task.description = description;
  if (status !== undefined) {
    if (!ALLOWED_STATUSES.includes(status)) return res.status(400).json({ error: `Status must be one of: ${ALLOWED_STATUSES.join(', ')}` });
    task.status = status;
  }

  res.json(task);
});

router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Task not found' });

  const removed = tasks.splice(idx, 1)[0];
  res.json({ message: 'Task deleted', task: removed });
});

router.post('/:id/complete', (req, res) => {
  const id = parseInt(req.params.id, 10);
  const task = findTaskById(id);
  if (!task) return res.status(404).json({ error: 'Task not found' });
  task.status = 'Completed';
  res.json(task);
});

module.exports = router;

