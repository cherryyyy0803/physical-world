import assert from 'node:assert/strict';
import { buildApp } from '../apps/ai-service/src/app.ts';
import { assertProjectileParams, flightTime, range, solveChallenge, trajectory } from '../packages/physics-core/src/index.ts';
import { KNOWLEDGE_CARDS } from '../apps/web/src/learning/knowledge.ts';
import { CHALLENGE_STORIES } from '../apps/web/src/learning/scenarios.ts';
import { compareRuns, isSavedRuns } from '../apps/web/src/learning/comparison.ts';
import { isIdList, readLocal } from '../apps/web/src/learning/progress.ts';

const a = { v0: 10, h: 20, g: 9.8 };
const b = { ...a, v0: 20 };
assert.equal(flightTime(a), flightTime(b));
assert.equal(range(b), range(a) * 2);
assert.match(compareRuns(a, b), /2.00倍.*时间保持不变/);
assert.match(compareRuns(a, { ...b, h: 40 }), /多个量/);
assert.match(compareRuns({ ...a, h: 5 }, a), /2.00倍/);
assert.match(compareRuns(a, { ...a, g: 1.6 }), /2.47倍/);
assert.match(compareRuns(a, a), /参数相同/);
assert.equal(trajectory(a).at(-1)?.y, 0);
for (const card of KNOWLEDGE_CARDS) {
  card.presets.forEach(assertProjectileParams);
  assert.ok(card.answer >= 0 && card.answer < card.options.length);
}
assert.equal(KNOWLEDGE_CARDS.length, 6);
assert.equal(isSavedRuns([{ params: a, capturedAt: new Date().toISOString() }]), true);
assert.equal(isSavedRuns([{ params: { ...a, g: -1 }, capturedAt: new Date().toISOString() }]), false);
assert.equal(isSavedRuns([{ params: a, capturedAt: 'bad date' }]), false);
let raw = '{broken';
Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: () => raw } });
assert.deepEqual(readLocal('test', [], isIdList), []);
raw = JSON.stringify(['proj-v0-time']);
assert.deepEqual(readLocal('test', [], isIdList), ['proj-v0-time']);
raw = JSON.stringify({ unexpected: true });
assert.deepEqual(readLocal('test', [], isIdList), []);
Object.defineProperty(globalThis, 'localStorage', { configurable: true, get: () => { throw new Error('blocked storage'); } });
assert.deepEqual(readLocal('test', [], isIdList), []);
console.log('PASS comparison physics, six knowledge presets, corrupt/blocked storage fallback');

process.env.LOG_LEVEL = 'silent';
const app = await buildApp();
try {
  const response = await app.inject({ method: 'GET', url: '/api/challenge/catalog' });
  assert.equal(response.statusCode, 200);
  const catalog = response.json();
  assert.equal(catalog.length, 8);
  assert.equal(new Set(catalog.map((item: { id: string }) => item.id)).size, 8);
  for (const challenge of catalog) {
    assert.ok(CHALLENGE_STORIES[challenge.id]);
    const v0 = solveChallenge(challenge);
    assert.notEqual(v0, null);
    const result = await app.inject({ method: 'POST', url: '/api/challenge/verify', payload: { challenge, params: { ...challenge.fixed, v0 } } });
    assert.equal(result.statusCode, 200);
    assert.equal(result.json().pass, true, challenge.id);
  }
  const challenge = catalog[0];
  const forged = { ...challenge, fixed: { h: 20, g: 9.8 }, target: { ...challenge.target, min: 0, max: 1000 } };
  const tampered = await app.inject({ method: 'POST', url: '/api/challenge/verify', payload: { challenge: forged, params: { v0: 1, ...challenge.fixed } } });
  assert.equal(tampered.json().pass, false, 'Client target edits must not bypass canonical challenge');
  const changedFixed = await app.inject({ method: 'POST', url: '/api/challenge/verify', payload: { challenge, params: { v0: 15, ...challenge.fixed, h: 5 } } });
  assert.equal(changedFixed.json().pass, false);
  const missing = await app.inject({ method: 'POST', url: '/api/challenge/verify', payload: { challenge, params: { v0: 15 } } });
  assert.equal(missing.statusCode, 400);
  const outOfRange = await app.inject({ method: 'POST', url: '/api/challenge/verify', payload: { challenge, params: { ...challenge.fixed, v0: 999 } } });
  assert.equal(outOfRange.statusCode, 400);
  const unknown = await app.inject({ method: 'POST', url: '/api/challenge/verify', payload: { challenge: { ...challenge, id: 'forged' }, params: a } });
  assert.equal(unknown.statusCode, 404);
  console.log('PASS eight solvable scenarios, server-owned targets, fixed conditions, missing/out-of-range rejection');
} finally { await app.close(); }
