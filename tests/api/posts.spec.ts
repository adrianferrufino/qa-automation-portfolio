import { test, expect } from '@playwright/test';

/**
 * API tests use Playwright's `request` fixture — no browser is launched,
 * so these run fast and are ideal for validating a data contract
 * independent of any UI.
 *
 * Target: https://jsonplaceholder.typicode.com (free fake REST API).
 * Note: write endpoints (POST/PUT/PATCH/DELETE) are faked — they return a
 * realistic response but don't actually persist. That's fine here: we're
 * asserting the contract (status code, echoed body, headers), which is
 * exactly what these tests are for.
 */
test.describe('Posts API', () => {
  test('GET /posts returns a list of 100 posts', async ({ request }) => {
    const response = await request.get('/posts');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('application/json');

    const posts = await response.json();
    expect(Array.isArray(posts)).toBe(true);
    expect(posts).toHaveLength(100);
    expect(posts[0]).toMatchObject({
      userId: expect.any(Number),
      id: expect.any(Number),
      title: expect.any(String),
      body: expect.any(String),
    });
  });

  test('GET /posts/:id returns a single post', async ({ request }) => {
    const response = await request.get('/posts/1');
    expect(response.status()).toBe(200);

    const post = await response.json();
    expect(post.id).toBe(1);
  });

  test('GET /posts/:id with a non-existent id returns 404', async ({ request }) => {
    const response = await request.get('/posts/99999');
    expect(response.status()).toBe(404);
  });

  test('GET /posts/:id/comments returns related comments', async ({ request }) => {
    const response = await request.get('/posts/1/comments');
    expect(response.status()).toBe(200);

    const comments = await response.json();
    expect(comments.length).toBeGreaterThan(0);
    for (const comment of comments) {
      expect(comment.postId).toBe(1);
    }
  });

  test('POST /posts creates a resource and echoes the payload', async ({ request }) => {
    const payload = { title: 'foo', body: 'bar', userId: 1 };
    const response = await request.post('/posts', { data: payload });

    expect(response.status()).toBe(201);
    const created = await response.json();
    expect(created).toMatchObject(payload);
    expect(created.id).toBeDefined();
  });

  test('PUT /posts/:id updates a resource', async ({ request }) => {
    const payload = { id: 1, title: 'updated title', body: 'updated body', userId: 1 };
    const response = await request.put('/posts/1', { data: payload });

    expect(response.status()).toBe(200);
    const updated = await response.json();
    expect(updated.title).toBe('updated title');
  });

  test('DELETE /posts/:id succeeds', async ({ request }) => {
    const response = await request.delete('/posts/1');
    expect(response.status()).toBe(200);
  });
});
