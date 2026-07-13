import { test, expect } from '@playwright/test';

test.describe('Users API', () => {
  test('GET /users returns 10 users with expected shape', async ({ request }) => {
    const response = await request.get('/users');
    expect(response.status()).toBe(200);

    const users = await response.json();
    expect(users).toHaveLength(10);

    for (const user of users) {
      expect(user).toMatchObject({
        id: expect.any(Number),
        name: expect.any(String),
        username: expect.any(String),
        email: expect.stringContaining('@'),
        address: expect.any(Object),
      });
    }
  });

  test('GET /users/:id/albums returns albums owned by that user', async ({ request }) => {
    const response = await request.get('/users/1/albums');
    expect(response.status()).toBe(200);

    const albums = await response.json();
    expect(albums.length).toBeGreaterThan(0);
    for (const album of albums) {
      expect(album.userId).toBe(1);
    }
  });

  test('response time for GET /users is under a reasonable threshold', async ({ request }) => {
    const start = Date.now();
    const response = await request.get('/users');
    const elapsedMs = Date.now() - start;

    expect(response.status()).toBe(200);
    // Generous threshold for a public demo API over the network — the point
    // is demonstrating *how* you'd assert on performance, not a strict SLA.
    expect(elapsedMs).toBeLessThan(3000);
  });
});
