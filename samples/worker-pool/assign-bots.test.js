'use strict';

const assert = require('node:assert/strict');
const { test } = require('node:test');
const { assignBots } = require('./assign-bots');

const limits = { maxPerWorker: 4, maxWorkersPerType: 2 };
const empty = () => ({ workers: new Map(), assignments: new Map() });
const make = (type, count, start = 0) => Array.from({ length: count }, (_, i) => ({ id: `${type}-${start + i}`, type }));
const sizes = ({ assignments }) => {
  const count = {};
  for (const worker of assignments.values()) count[worker] = (count[worker] || 0) + 1;
  return Object.values(count).sort((a, b) => b - a);
};

test('abre outra worker só quando a atual enche', () => {
  assert.equal(assignBots(make('a', 4), empty(), limits).workers.size, 1);
  assert.equal(assignBots(make('a', 5), empty(), limits).workers.size, 2);
});

test('nunca mistura tipos na mesma worker', () => {
  const { workers, assignments } = assignBots([...make('a', 3), ...make('b', 3)], empty(), limits);
  for (const [id, worker] of assignments) assert.equal(workers.get(worker), id.split('-')[0]);
});

test('no teto de workers, distribui o excesso por igual', () => {
  const result = assignBots(make('a', 12), empty(), limits);
  assert.equal(result.workers.size, 2);
  assert.deepEqual(sizes(result), [6, 6]);
});

test('contas existentes não mudam de worker quando a frota cresce', () => {
  const before = assignBots(make('a', 5), empty(), limits);
  const after = assignBots([...make('a', 5), ...make('a', 3, 5)], before, limits);
  for (const [id, worker] of before.assignments) assert.equal(after.assignments.get(id), worker);
});

test('conta que troca de tipo migra e a worker vazia é encerrada', () => {
  const before = assignBots([{ id: 'x', type: 'a' }], empty(), limits);
  const after = assignBots([{ id: 'x', type: 'b' }], before, limits);
  assert.equal(after.workers.get(after.assignments.get('x')), 'b');
  assert.deepEqual(after.retired, [0]);
});
