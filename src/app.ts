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

export = app;
