import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseNewsImagePlan } from '../app/lib/newsImagePlan.ts';

const keys = ['news/a.jpg', 'news/b.webp', 'news/c.png'];
const plan = (entries) => JSON.stringify(entries);

test('reorder, remove and add new photos', () => {
  const result = parseNewsImagePlan(
    plan([{ type: 'new', index: 1 }, { type: 'existing', key: 'news/c.png' }, { type: 'existing', key: 'news/a.jpg' }, { type: 'new', index: 0 }]),
    '1', keys, 2,
  );
  assert.deepEqual(result.entries, [
    { type: 'new', index: 1 }, { type: 'existing', key: 'news/c.png' }, { type: 'existing', key: 'news/a.jpg' }, { type: 'new', index: 0 },
  ]);
  assert.equal(result.coverPosition, 1);
});

test('foreign keys (another article) and out-of-range indices are dropped', () => {
  const result = parseNewsImagePlan(
    plan([{ type: 'existing', key: 'news/other-article.jpg' }, { type: 'new', index: 5 }, { type: 'new', index: -1 }, { type: 'new', index: 0.5 }, { type: 'existing', key: 'news/b.webp' }]),
    '0', keys, 1,
  );
  assert.deepEqual(result.entries, [{ type: 'existing', key: 'news/b.webp' }]);
});

test('duplicates are ignored', () => {
  const result = parseNewsImagePlan(
    plan([{ type: 'existing', key: 'news/a.jpg' }, { type: 'existing', key: 'news/a.jpg' }, { type: 'new', index: 0 }, { type: 'new', index: 0 }]),
    '', keys, 1,
  );
  assert.deepEqual(result.entries, [{ type: 'existing', key: 'news/a.jpg' }, { type: 'new', index: 0 }]);
});

test('empty plan removes all photos', () => {
  const result = parseNewsImagePlan('[]', '0', keys, 0);
  assert.deepEqual(result.entries, []);
  assert.equal(result.coverPosition, 0);
});

test('missing or broken plan keeps current photos untouched', () => {
  for (const raw of ['', 'not json', '{"type":"existing"}', 'null']) {
    const result = parseNewsImagePlan(raw, '2', keys, 3);
    assert.deepEqual(result.entries.map((entry) => entry.key), keys, raw);
    assert.equal(result.coverPosition, 0);
  }
});

test('invalid cover position falls back to the first photo', () => {
  const entries = plan([{ type: 'existing', key: 'news/a.jpg' }, { type: 'existing', key: 'news/b.webp' }]);
  for (const cover of ['', 'x', '-1', '2', '99']) {
    assert.equal(parseNewsImagePlan(entries, cover, keys, 0).coverPosition, 0, cover);
  }
  assert.equal(parseNewsImagePlan(entries, '1', keys, 0).coverPosition, 1);
});

test('garbage entries are skipped', () => {
  const result = parseNewsImagePlan(JSON.stringify([null, 3, 'x', {}, { type: 'new' }, { type: 'existing', key: 7 }, { type: 'new', index: '0' }]), '0', keys, 1);
  assert.deepEqual(result.entries, []);
});
