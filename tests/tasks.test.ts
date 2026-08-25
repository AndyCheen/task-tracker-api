import { describe, test, expect } from '@jest/globals';
import supertest = require('supertest');
import app = require('../src/app');

// NOTE: all tests in this file share the same in-memory `tasks` array (the
// `../src/app` module is only loaded once per test file), so ordering matters:
// the "empty list" check below must run before any POST test creates tasks.
describe('GET /tasks (before any task exists)', () => {
  test('returns an empty array when no tasks have been created yet', async () => {
    const response = await supertest(app).get('/tasks');

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });
});

describe('POST /tasks', () => {
  test('creates a task and returns it with a generated id and createdAt', async () => {
    const response = await supertest(app).post('/tasks').send({ title: 'Buy milk' });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ title: 'Buy milk' });
    expect(typeof response.body.id).toBe('string');
    expect(response.body.id.length).toBeGreaterThan(0);
    expect(typeof response.body.createdAt).toBe('string');
    expect(Number.isNaN(Date.parse(response.body.createdAt))).toBe(false);
  });

  test('rejects a request with no title', async () => {
    const response = await supertest(app).post('/tasks').send({});

    expect(response.status).toBe(400);
  });

  test('rejects a request with a non-string title', async () => {
    const response = await supertest(app).post('/tasks').send({ title: 123 });

    expect(response.status).toBe(400);
  });

  test('rejects a request with a blank title', async () => {
    const response = await supertest(app).post('/tasks').send({ title: '   ' });

    expect(response.status).toBe(400);
  });

  test('assigns distinct ids to separately created tasks', async () => {
    const first = await supertest(app).post('/tasks').send({ title: 'Task A' });
    const second = await supertest(app).post('/tasks').send({ title: 'Task B' });

    expect(first.body.id).not.toBe(second.body.id);
  });
});

describe('GET /tasks (after tasks have been created)', () => {
  test('returns all created tasks sorted by createdAt ascending', async () => {
    const response = await supertest(app).get('/tasks');

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(3);
    expect(response.body.map((task: { title: string }) => task.title)).toEqual([
      'Buy milk',
      'Task A',
      'Task B',
    ]);

    const createdAtTimestamps = response.body.map((task: { createdAt: string }) =>
      Date.parse(task.createdAt)
    );
    const sortedTimestamps = [...createdAtTimestamps].sort((a, b) => a - b);
    expect(createdAtTimestamps).toEqual(sortedTimestamps);
  });
});

// NOTE: every suite in this file shares one in-memory `tasks` array, and the
// GET check above asserts an exact count of 3. So no suite that creates tasks may
// be inserted above that assertion — new suites belong below this line.
describe('DELETE /tasks/:id', () => {
  test('deletes an existing task and returns 204', async () => {
    const created = await supertest(app).post('/tasks').send({ title: 'Task to delete' });
    const { id } = created.body;

    const deleted = await supertest(app).delete(`/tasks/${id}`);

    expect(deleted.status).toBe(204);
    expect(deleted.body).toEqual({});

    const list = await supertest(app).get('/tasks');
    expect(list.body.map((task: { id: string }) => task.id)).not.toContain(id);
  });

  test('returns 404 for an unknown id', async () => {
    const response = await supertest(app).delete('/tasks/does-not-exist');

    expect(response.status).toBe(404);
  });

  test('returns 404 when deleting the same task twice', async () => {
    const created = await supertest(app).post('/tasks').send({ title: 'Delete me twice' });
    const { id } = created.body;

    const first = await supertest(app).delete(`/tasks/${id}`);
    const second = await supertest(app).delete(`/tasks/${id}`);

    expect(first.status).toBe(204);
    expect(second.status).toBe(404);
  });
});

describe('GET /tasks/:id', () => {
  test('returns a single task by id', async () => {
    const created = await supertest(app).post('/tasks').send({ title: 'Fetch me' });

    const response = await supertest(app).get(`/tasks/${created.body.id}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(created.body);
  });

  test('returns 404 for an unknown id', async () => {
    const response = await supertest(app).get('/tasks/does-not-exist');

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('task not found');
  });

  test('returns 404 for a task that was deleted', async () => {
    const created = await supertest(app).post('/tasks').send({ title: 'Gone soon' });
    const { id } = created.body;

    await supertest(app).delete(`/tasks/${id}`);
    const response = await supertest(app).get(`/tasks/${id}`);

    expect(response.status).toBe(404);
  });
});
