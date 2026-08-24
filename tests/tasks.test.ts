import { describe, test, expect } from '@jest/globals';
import supertest = require('supertest');
import app = require('../src/app');

describe('POST /tasks', () => {
  test('creates a task and returns it with a generated id', async () => {
    const response = await supertest(app).post('/tasks').send({ title: 'Buy milk' });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ title: 'Buy milk' });
    expect(typeof response.body.id).toBe('string');
    expect(response.body.id.length).toBeGreaterThan(0);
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
