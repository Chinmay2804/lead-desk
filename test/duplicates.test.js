import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer } from './helpers.js';

test('tapping Send twice creates one lead and one email', async (t) => {
  const s = await startTestServer();
  t.after(s.close);
  const body = { name: 'A', email: 'a@mail.example', message: 'Hi', submission_id: 'abc' };
  const send = () => s.request('/api/leads', { method: 'POST', body });

  const [first, second] = await Promise.all([send(), send()]);

  assert.equal(first.body.id, second.body.id);
  assert.equal(s.db.prepare('SELECT COUNT(*) AS n FROM leads').get().n, 1);
  assert.equal(s.db.prepare('SELECT COUNT(*) AS n FROM outbox').get().n, 1);
});
