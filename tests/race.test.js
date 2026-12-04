const test = require('node:test');
const assert = require('node:assert');
const { schedule } = require('../src/core/schedule');
const { normalizeConfig } = require('../src/core/config');
const { raceView, nextShiftText } = require('../src/core/race');
const { cacheWindowMs } = require('../src/providers/claude');

const c = normalizeConfig({ startTime: '09:00', endTime: '18:00', lunchStart: '12:00', lunchEnd: '13:00', workDays: [1, 2, 3, 4, 5] });
const view = (iso, opts) => { const now = new Date(iso); return raceView(now, c, schedule(now, c), opts); };

test('car runs during work, positioned by shift progress', () => {
  const v = view('2026-12-03T15:00:00');
  assert.equal(v.mode, 'run');
  assert.ok(Math.abs(v.progress - 6 / 9) < 0.001);
});

test('car pits at lunch and during a stand-up break', () => {
  assert.deepEqual(view('2026-12-03T12:30:00').mode, 'pit');
  assert.equal(view('2026-12-03T12:30:00').label, 'PIT');
  const now = new Date('2026-12-03T10:00:00');
  const v = raceView(now, c, schedule(now, c), { breakUntil: now.getTime() + 60000 });
  assert.equal(v.mode, 'pit');
  assert.equal(v.label, 'BOX BOX');
  assert.equal(raceView(now, c, schedule(now, c), { breakUntil: now.getTime() - 1 }).mode, 'run');
});

test('grid before the shift, flag after it, garage on days off', () => {
  assert.equal(view('2026-12-03T07:00:00').mode, 'grid');
  assert.equal(view('2026-12-03T19:00:00').mode, 'finish');
  const sat = view('2026-12-05T11:00:00');
  assert.equal(sat.mode, 'garage');
  assert.equal(sat.next.getDay(), 1);
});

test('overtime keeps the car running', () => {
  assert.equal(view('2026-12-03T19:00:00', { overtime: true }).mode, 'run');
});

test('garage text names the next shift', () => {
  const now = new Date('2026-12-05T19:00:00');
  const t = nextShiftText(now, new Date('2026-12-07T09:00:00'));
  assert.equal(t.when, 'Next shift Mon 09:00');
  assert.equal(t.until, 'in 1d 14h');
});

test('Claude reading is re-checked sooner after a reset or when used up', () => {
  const now = Date.parse('2026-12-04T10:00:00Z');
  const ok = (session, weekly) => ({ status: 'ok', metrics: { session, weekly } });
  const future = '2026-12-04T12:00:00Z', past = '2026-12-04T09:00:00Z';
  assert.equal(cacheWindowMs(ok({ remaining: 60, resetAt: future }, { remaining: 40, resetAt: future }), now, false), 5 * 60000);
  assert.equal(cacheWindowMs(ok({ remaining: 60, resetAt: future }, { remaining: 0, resetAt: future }), now, false), 2 * 60000);
  assert.equal(cacheWindowMs(ok({ remaining: 60, resetAt: past }, { remaining: 40, resetAt: future }), now, false), 60000);
  assert.equal(cacheWindowMs(ok({ remaining: 60, resetAt: future }, { remaining: 40, resetAt: future }), now, true), 30000);
});
