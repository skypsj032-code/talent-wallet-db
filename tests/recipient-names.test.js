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

test('extracts names from a worship attendance memo and flags uncertain attendance', () => {
  const roster = [
    { id: 'one', name: '김하나' }, { id: 'two', name: '김두리' },
    { id: 'three', name: '이세나' }, { id: 'four', name: '박네나' },
    { id: 'five', name: '최다섯' }, { id: 'six', name: '정보류' }
  ];
  const memo = '[1~3부예배 / 5명]\n하나 두리\n세나\n따로 - 네나\n다섯 - 예배위원\n보류 - 현장에 오도록 기도해주세요!';
  const result = resolveRecipientNames(memo, roster);
  assert.deepEqual(result.ids, ['one', 'two', 'three', 'four', 'five']);
  assert.deepEqual(result.missing, []);
  assert.deepEqual(result.header, { label: '1~3부예배', expected: 5, onePer: true });
  assert.equal(result.review.length, 1);
  assert.equal(result.review[0].name, '보류');
  assert.deepEqual(result.review[0].candidates.map((x) => x.id), ['six']);
});

test('does not guess between members sharing an abbreviated name', () => {
  const roster = [{ id: 'one', name: '김하나' }, { id: 'two', name: '이하나' }];
  const short = resolveRecipientNames('하나', roster);
  assert.deepEqual(short.ids, []);
  assert.deepEqual(short.ambiguous, ['하나']);
  assert.deepEqual(short.ambiguousDetails[0].candidates, ['김하나', '이하나']);
  const full = resolveRecipientNames('김하나', roster);
  assert.deepEqual(full.ids, ['one']);
});

test('does not treat a two-syllable full name as certain when it is also another member’s given name', () => {
  const result = resolveRecipientNames('하나', [{ id: 'one', name: '하나' }, { id: 'two', name: '김하나' }]);
  assert.deepEqual(result.ids, []);
  assert.deepEqual(result.ambiguousDetails[0].candidates, ['하나', '김하나']);
});

test('includes an unavailable sender when checking ambiguous shortened names', () => {
  const roster = [{ id: 'self', name: '김하나', disabled: true }, { id: 'other', name: '이하나' }];
  const short = resolveRecipientNames('하나', roster);
  assert.deepEqual(short.ids, []);
  assert.deepEqual(short.ambiguous, ['하나']);
  const ownName = resolveRecipientNames('김하나', roster);
  assert.deepEqual(ownName.ids, []);
  assert.deepEqual(ownName.unavailable, ['김하나']);
});

test('deduplicates a full name and its abbreviation for the same member', () => {
  const result = resolveRecipientNames('김하나 하나', members);
  assert.deepEqual(result.ids, ['one']);
  assert.equal(result.duplicates, 1);
});
