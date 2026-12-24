import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

async function setup(t) {
  const s = await startTestServer({ clock: () => new Date('2026-03-10T09:00:00+05:30') });
  t.after(s.close);
  addUser(s.db, { id: 1, role: 'manager', team: 'sales' });
  s.db.exec(`INSERT INTO leads (id, name, email, message, team, created_at)
    VALUES (1, 'S', 's@b.c', 'Hi', 'sales', '2026-03-09T06:00:00.000Z'),
           (2, 'A', 'a@b.c', 'Hi', 'accounts', '2026-03-09T06:00:00.000Z')`);
  return s;
}

test('a manager lists only their own team', async (t) => {
  const s = await setup(t);
  const { body } = await s.request('/api/leads', { userId: 1 });
  assert.deepEqual(body.map((l) => l.id), [1]);
});

test("another team's lead cannot be opened or annotated by id", async (t) => {
  const s = await setup(t);
  assert.equal((await s.request('/api/leads/2', { userId: 1 })).status, 404);
  const note = await s.request('/api/leads/2/notes', { method: 'POST', userId: 1, body: { text: 'x' } });
  assert.equal(note.status, 404);
});

test('the summary endpoint does not return lead details', async (t) => {
  const s = await setup(t);
  const { body } = await s.request('/api/internal/digest', { method: 'POST' });
  assert.deepEqual(body, { date: '2026-03-09', count: 2 });
});
