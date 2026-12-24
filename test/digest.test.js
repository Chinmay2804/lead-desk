import { test } from 'node:test';
import assert from 'node:assert/strict';
import { digestWindow } from '../server/lib/digest.js';

process.env.TZ = 'UTC'; // as on Lambda

test('summary window is the whole IST day, even on a UTC server', () => {
  const { start, end } = digestWindow(new Date('2026-03-10T09:00:00+05:30'));
  assert.equal(start.toISOString(), '2026-03-08T18:30:00.000Z');
  assert.equal(end.toISOString(), '2026-03-09T18:29:59.999Z');
});
