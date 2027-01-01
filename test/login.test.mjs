import test from 'node:test';
import assert from 'node:assert/strict';
import { toEmail } from '../config.js';

test('turns a username into the shared account email', () => {
  assert.equal(toEmail(' Operator '), 'operator@daily-report.internal');
});

test('keeps a full email', () => {
  assert.equal(toEmail('a@b.com'), 'a@b.com');
});
