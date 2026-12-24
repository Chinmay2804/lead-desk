import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startTestServer, addUser } from './helpers.js';

test('listing leads does not run extra queries per lead', async (t) => {
  const s = await startTestServer();
  t.after(s.close);
  addUser(s.db, { id: 1, role: 'admin', team: 'sales' });
  const insert = s.db.prepare("INSERT INTO leads (name, email, message, owner_id) VALUES ('A', 'a@b.c', 'Hi', 1)");
  for (let i = 0; i < 20; i++) insert.run();
  s.db.exec("INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, 'x'), (1, 1, 'y')");

  let queries = 0;
  const prepare = s.db.prepare.bind(s.db);
  s.db.prepare = (sql) => {
    queries += 1;
    return prepare(sql);
  };
  const { body } = await s.request('/api/leads', { userId: 1 });

  assert.equal(queries, 2); // the signed-in user, then the list
  const lead = body.find((l) => l.id === 1);
  assert.equal(lead.owner_name, 'User 1');
  assert.equal(lead.notes_count, 2);
});
