import express = require('express');
import crypto = require('node:crypto');

interface Task {
  id: string;
  title: string;
  createdAt: string;
}

const tasks: Task[] = [];

const app = express();
app.use(express.json());

app.post('/tasks', (req: express.Request, res: express.Response) => {
  const title = (req.body as { title?: unknown } | undefined)?.title;

  if (typeof title !== 'string' || title.trim() === '') {
    res.status(400).json({ error: 'title is required and must be a non-empty string' });
    return;
  }

  const task: Task = { id: crypto.randomUUID(), title, createdAt: new Date().toISOString() };
  tasks.push(task);
  res.status(201).json(task);
});

app.get('/tasks', (_req: express.Request, res: express.Response) => {
  const sortedByCreatedAt = [...tasks].sort(
    (a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt)
  );
  res.status(200).json(sortedByCreatedAt);
});

app.get('/tasks/:id', (req: express.Request, res: express.Response) => {
  const task = tasks.find((task) => task.id === req.params.id);

  if (task === undefined) {
    res.status(404).json({ error: 'task not found' });
    return;
  }

  res.status(200).json(task);
});

app.delete('/tasks/:id', (req: express.Request, res: express.Response) => {
  const index = tasks.findIndex((task) => task.id === req.params.id);

  if (index === -1) {
    res.status(404).json({ error: 'task not found' });
    return;
  }

  tasks.splice(index, 1);
  res.status(204).end();
});

export = app;
