import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runInThisContext } from 'node:vm';
import { RECIPIENT_NAMES_SOURCE } from '../worker/recipient-names.js';

const resolveRecipientNames = runInThisContext('(' + RECIPIENT_NAMES_SOURCE + ')');

const members = [
  { id: 'one', name: '김하나' },
  { id: 'two', name: '김두리' },
  { id: 'three', name: '이세나' },
  { id: 'four', name: 'Jean Paul' },
  { id: 'five', name: '선택불가', disabled: true }
];

test('matches pasted names separated by spaces, commas and newlines once each', () => {
  const result = resolveRecipientNames('김하나 김두리, 이세나\n김하나', members);
  assert.deepEqual(result.ids, ['one', 'two', 'three']);
  assert.deepEqual(result.missing, []);
  assert.equal(result.duplicates, 1);
});

test('reports missing, ambiguous and unavailable names so the UI can stop a partial payout', () => {
  const roster = [...members, { id: 'another', name: '김두리' }];
  const result = resolveRecipientNames('김하나, 김두리, 없는사람, 선택불가', roster);
  assert.deepEqual(result.ids, ['one']);
  assert.deepEqual(result.ambiguous, ['김두리']);
  assert.deepEqual(result.missing, ['없는사람']);
  assert.deepEqual(result.unavailable, ['선택불가']);
});

test('recognizes registered names with spaces and normalizes Unicode', () => {
  const result = resolveRecipientNames('jean   paul; ' + '김하나'.normalize('NFD'), members);
  assert.deepEqual(result.ids, ['four', 'one']);
  assert.deepEqual(result.missing, []);
});
