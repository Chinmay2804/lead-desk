import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/app.js';
import { startTestServer } from './helpers.js';

test('a second copy of the API reports the same count', async (t) => {
  const first = await startTestServer();
  const second = createApp({ db: first.db }).listen(0);
  t.after(async () => {
    second.close();
    await first.close();
  });

  await first.request('/api/leads', { method: 'POST', body: { name: 'A', email: 'a@mail.example', message: 'Hi' } });
  const res = await fetch(`http://127.0.0.1:${second.address().port}/api/stats`);
  assert.deepEqual(await res.json(), { leadsToday: 1 });
});

test('the count starts at midnight IST', async (t) => {
  const s = await startTestServer({ clock: () => new Date('2026-03-10T10:00:00+05:30') });
  t.after(s.close);
  const insert = s.db.prepare("INSERT INTO leads (name, email, message, created_at) VALUES ('A', 'a@b.c', 'Hi', ?)");
  insert.run('2026-03-09T18:29:00.000Z'); // 23:59 IST yesterday
  insert.run('2026-03-09T18:31:00.000Z'); // 00:01 IST today
  assert.deepEqual((await s.request('/api/stats')).body, { leadsToday: 1 });
});
