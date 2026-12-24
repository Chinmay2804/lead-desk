import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { openDb, migrate } from '../server/db.js';
import { addUser } from './helpers.js';

test('notes written before migration 003 keep their text', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lead-desk-'));
  for (const file of ['001_init.sql', '002_notes.sql']) {
    copyFileSync(join('server/migrations', file), join(dir, file));
  }
  const db = openDb();
  migrate(db, dir);
  addUser(db, { id: 1, role: 'admin', team: 'sales' });
  db.exec("INSERT INTO leads (id, name, email, message) VALUES (1, 'A', 'a@b.c', 'Hi')");
  db.exec("INSERT INTO notes (lead_id, author_id, body) VALUES (1, 1, 'Called back')");

  migrate(db);

  assert.equal(db.prepare('SELECT content FROM notes').get().content, 'Called back');
});

test('seeded notes have text', () => {
  const path = join(mkdtempSync(join(tmpdir(), 'lead-desk-')), 'seed.db');
  execFileSync(process.execPath, ['server/seed.js'], { env: { ...process.env, DB_PATH: path } });
  const { n } = openDb(path).prepare('SELECT COUNT(*) AS n FROM notes WHERE content IS NULL').get();
  assert.equal(n, 0);
});
