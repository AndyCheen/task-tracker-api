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
