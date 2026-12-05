import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseLocalDateTime } from '../app/lib/datetime.ts';

test('winter time (CET, UTC+1)', () => {
  assert.equal(parseLocalDateTime('2026-01-22T18:00'), '2026-01-22T17:00:00.000Z');
});

test('summer time (CEST, UTC+2)', () => {
  assert.equal(parseLocalDateTime('2026-06-07T12:34'), '2026-06-07T10:34:00.000Z');
});

test('seconds are accepted', () => {
  assert.equal(parseLocalDateTime('2026-06-07T12:34:56'), '2026-06-07T10:34:56.000Z');
});

test('midnight crossing the UTC date boundary', () => {
  assert.equal(parseLocalDateTime('2026-03-01T00:30'), '2026-02-28T23:30:00.000Z');
});

test('DST switch days resolve to the right offset', () => {
  // 29 Mar 2026: clocks jump 02:00 -> 03:00. 01:30 is still CET, 03:30 is CEST.
  assert.equal(parseLocalDateTime('2026-03-29T01:30'), '2026-03-29T00:30:00.000Z');
  assert.equal(parseLocalDateTime('2026-03-29T03:30'), '2026-03-29T01:30:00.000Z');
  // 25 Oct 2026: clocks fall back 03:00 -> 02:00.
  assert.equal(parseLocalDateTime('2026-10-25T04:00'), '2026-10-25T03:00:00.000Z');
  assert.equal(parseLocalDateTime('2026-10-24T12:00'), '2026-10-24T10:00:00.000Z');
});

test('invalid or empty input returns undefined', () => {
  for (const raw of ['', '   ', 'abc', '2026-02-30T10:00', '2026-13-01T10:00', '2026-01-01T24:00', '2026-01-01T10:60', '2026-01-01']) {
    assert.equal(parseLocalDateTime(raw), undefined, raw);
  }
});

test('result does not depend on the server time zone', () => {
  // Same answer whatever TZ the process runs in (the logic uses Intl with an explicit zone).
  assert.equal(parseLocalDateTime('2026-07-01T09:00', 'Europe/Bratislava'), '2026-07-01T07:00:00.000Z');
  assert.equal(parseLocalDateTime('2026-07-01T09:00', 'UTC'), '2026-07-01T09:00:00.000Z');
});

import { formatLocalDateTime } from '../app/lib/datetime.ts';

test('formatLocalDateTime shows stored UTC instants in Slovak time', () => {
  assert.equal(formatLocalDateTime('2026-06-07T10:34:00.000Z'), '2026-06-07T12:34');
  assert.equal(formatLocalDateTime('2026-01-22T17:00:00.000Z'), '2026-01-22T18:00');
  assert.equal(formatLocalDateTime('2026-02-28T23:30:00.000Z'), '2026-03-01T00:30');
  assert.equal(formatLocalDateTime(new Date('2026-06-07T10:34:00Z')), '2026-06-07T12:34');
  assert.equal(formatLocalDateTime('garbage'), '');
});

test('format and parse round-trip', () => {
  for (const iso of ['2026-03-29T00:30:00.000Z', '2026-03-29T01:30:00.000Z', '2026-10-25T03:00:00.000Z', '2026-12-31T23:59:00.000Z']) {
    assert.equal(parseLocalDateTime(formatLocalDateTime(iso)), iso, iso);
  }
});
