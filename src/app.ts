import express = require('express');
import crypto = require('node:crypto');

interface Task {
  id: string;
  title: string;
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

  const task: Task = { id: crypto.randomUUID(), title };
  tasks.push(task);
  res.status(201).json(task);
});

export = app;
