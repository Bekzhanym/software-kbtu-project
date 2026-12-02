/* Node test runner with a FIXED clock. Usage: node tests/run-tests.js
 * Runs shared tests T1–T8 (CONTRACT §7) plus extra unit tests. No dependencies. */
'use strict';
process.env.TZ = process.env.TZ || 'Asia/Almaty';

const assert = require('assert');
const { BOOKINGS } = require('../src/bookings.js');
const { checkAvailability } = require('../src/availability.js');
const { parseLocalDateTime } = require('../src/validation.js');

const NOW = new Date(2026, 10, 25, 12, 0, 0); // 2026-11-25 12:00 local (fixed clock)
const SNAPSHOT = JSON.stringify(BOOKINGS);

let passed = 0, failed = 0;
const results = [];

function test(id, name, fn) {
  try {
    fn();
    passed++;
    results.push({ id, name, status: 'PASS' });
    console.log(`PASS  ${id.padEnd(4)} ${name}`);
  } catch (e) {
    failed++;
    results.push({ id, name, status: 'FAIL', error: e.message });
    console.log(`FAIL  ${id.padEnd(4)} ${name}\n        -> ${e.message}`);
  }
}

function expect(input, available, reasonCode) {
  const r = checkAvailability(input, BOOKINGS, NOW);
  assert.strictEqual(r.available, available, `available: expected ${available}, got ${r.available} (${r.reasonCode}: ${r.message})`);
  assert.strictEqual(r.reasonCode, reasonCode, `reasonCode: expected ${reasonCode}, got ${r.reasonCode}`);
  assert.ok(typeof r.message === 'string' && r.message.length > 0, 'message must be non-empty');
  return r;
}

const base = { start: '2026-12-09T12:00', durationMin: '60', blocked: false };

console.log(`Fixed clock: ${NOW.toString()}\n`);
console.log('--- Shared tests (T1–T8) ---');
test('T1', 'free interval -> Available', () => expect(base, true, 'AVAILABLE'));
test('T2', 'overlap with BK-1 -> Unavailable', () => {
  const r = expect({ ...base, start: '2026-12-09T11:00' }, false, 'OVERLAP');
  assert.ok(r.message.includes('BK-1'), 'message should name BK-1');
});
test('T3', 'blocked room -> Unavailable', () => expect({ ...base, blocked: true }, false, 'ROOM_BLOCKED'));
test('T4', 'duration 0 -> error', () => expect({ ...base, durationMin: '0' }, null, 'INVALID_DURATION'));
test('T5', 'duration 121 -> error', () => expect({ ...base, durationMin: '121' }, null, 'INVALID_DURATION'));
test('T6', 'past start -> error', () => expect({ ...base, start: '2026-11-20T10:00' }, null, 'START_NOT_FUTURE'));
test('T7', 'starts exactly when BK-1 ends (11:30) -> Available', () => expect({ ...base, start: '2026-12-09T11:30', durationMin: '30' }, true, 'AVAILABLE'));
test('T8', 'bookings unchanged after T1–T7', () => {
  assert.strictEqual(JSON.stringify(BOOKINGS), SNAPSHOT);
  assert.strictEqual(BOOKINGS.length, 3);
  assert.ok(Object.isFrozen(BOOKINGS) && Object.isFrozen(BOOKINGS[0]), 'bookings must be frozen');
});
const sharedPassed = results.filter(r => /^T\d$/.test(r.id) && r.status === 'PASS').length;

console.log('\n--- Extra unit tests ---');
test('U1', 'duration lower bound 1 -> Available', () => expect({ ...base, durationMin: '1' }, true, 'AVAILABLE'));
test('U2', 'duration upper bound 120 -> Available', () => expect({ ...base, durationMin: '120' }, true, 'AVAILABLE'));
test('U3', 'negative duration -> error', () => expect({ ...base, durationMin: '-5' }, null, 'INVALID_DURATION'));
test('U4', 'decimal duration 1.5 -> error', () => expect({ ...base, durationMin: '1.5' }, null, 'INVALID_DURATION'));
test('U5', 'non-numeric duration -> error', () => expect({ ...base, durationMin: 'abc' }, null, 'INVALID_DURATION'));
test('U6', 'empty duration -> error', () => expect({ ...base, durationMin: '' }, null, 'INVALID_DURATION'));
test('U7', 'impossible date 2026-02-30 -> error', () => expect({ ...base, start: '2026-02-30T10:00' }, null, 'INVALID_START'));
test('U8', 'empty start -> error', () => expect({ ...base, start: '' }, null, 'INVALID_START'));
test('U9', 'start == now -> error (not in the future)', () => expect({ ...base, start: '2026-11-25T12:00' }, null, 'START_NOT_FUTURE'));
test('U10', 'start one minute after now -> Available', () => expect({ ...base, start: '2026-11-25T12:01', durationMin: '30' }, true, 'AVAILABLE'));
test('U11', 'XSS string as duration -> error, payload not echoed', () => {
  const r = expect({ ...base, durationMin: '<img src=x onerror=alert(1)>' }, null, 'INVALID_DURATION');
  assert.ok(!r.message.includes('<'), 'message must not echo HTML');
});
test('U12', 'XSS string as start -> error', () => expect({ ...base, start: '<script>alert(1)</script>' }, null, 'INVALID_START'));
test('U13', 'ends exactly when BK-1 starts (09:30–10:00) -> Available', () => expect({ ...base, start: '2026-12-09T09:30', durationMin: '30' }, true, 'AVAILABLE'));
test('U14', 'interval containing BK-2 entirely -> Unavailable', () => expect({ ...base, start: '2026-12-10T13:30', durationMin: '120' }, false, 'OVERLAP'));
test('U15', 'rule order: blocked + overlap -> ROOM_BLOCKED', () => expect({ ...base, start: '2026-12-09T11:00', blocked: true }, false, 'ROOM_BLOCKED'));
test('U16', 'rule order: invalid duration + blocked -> INVALID_DURATION', () => expect({ ...base, durationMin: '0', blocked: true }, null, 'INVALID_DURATION'));
test('U17', 'scientific notation 1e2 -> error', () => expect({ ...base, durationMin: '1e2' }, null, 'INVALID_DURATION'));
test('U18', 'parseLocalDateTime rejects 25:00', () => assert.strictEqual(parseLocalDateTime('2026-12-09T25:00'), null));
test('U19', 'frozen bookings cannot be mutated', () => {
  try { BOOKINGS[0].start = 'hacked'; } catch (_) { /* strict mode throws */ }
  assert.strictEqual(BOOKINGS[0].start, '2026-12-09T10:00');
});

console.log('\n--- Regression tests: duration limit (Issue #2) ---');
const OLD_DURATION_MSG = 'Duration must be a whole number of minutes from 1 to 120.';
test('R1', 'duration 0 -> error with the general 1..120 message', () => {
  const r = expect({ ...base, durationMin: '0' }, null, 'INVALID_DURATION');
  assert.strictEqual(r.message, OLD_DURATION_MSG);
});
test('R2', 'duration 120 (limit) -> Available', () => expect({ ...base, durationMin: '120' }, true, 'AVAILABLE'));
test('R3', 'duration 121 -> error naming the 120 limit and the entered value', () => {
  const r = expect({ ...base, durationMin: '121' }, null, 'INVALID_DURATION');
  assert.strictEqual(r.message, 'A booking can last at most 120 minutes. You entered 121 minutes — please reduce the duration.');
});
test('R4', 'overlap with an existing booking (BK-2) -> Unavailable', () => {
  const r = expect({ ...base, start: '2026-12-10T14:30', durationMin: '60' }, false, 'OVERLAP');
  assert.ok(r.message.includes('BK-2'), 'message should name BK-2');
});
test('R5', 'blocked room -> Unavailable', () => expect({ ...base, durationMin: '120', blocked: true }, false, 'ROOM_BLOCKED'));
test('R6', 'adjacent intervals 09:00–10:00 (BK-3) and 10:00–11:00 -> Available', () =>
  expect({ ...base, start: '2026-12-14T10:00', durationMin: '60' }, true, 'AVAILABLE'));
test('R7', 'start time in the past -> error', () => expect({ ...base, start: '2026-11-24T10:00', durationMin: '60' }, null, 'START_NOT_FUTURE'));
test('R8', 'existing bookings unchanged after all checks', () => {
  assert.strictEqual(JSON.stringify(BOOKINGS), SNAPSHOT);
  assert.strictEqual(BOOKINGS.length, 3);
});

console.log(`\nShared tests: ${sharedPassed}/8 passed`);
console.log(`All tests:    ${passed}/${passed + failed} passed, ${failed} failed`);
process.exitCode = failed ? 1 : 0;
