'use strict';

// Modelo simplificado, escrito para esta vitrine, da distribuição de contas entre worker threads do NTC Cloud.
//
// Regras:
//  1. estabilidade: conta já atribuída continua na mesma worker;
//  2. isolamento: cada worker cuida de um só tipo de automação;
//  3. equilíbrio: conta nova vai para a worker menos carregada do tipo dela;
//  4. contenção: cada tipo tem um teto de workers; no teto, a menos carregada absorve o excesso;
//  5. limpeza: worker sem conta é encerrada.

/**
 * @param {Array<{id: string, type: string}>} bots contas que precisam de worker
 * @param {{workers: Map<number, string>, assignments: Map<string, number>}} state estado anterior
 * @param {{maxPerWorker: number, maxWorkersPerType: number}} limits
 */
function assignBots(bots, state, { maxPerWorker, maxWorkersPerType }) {
  const workers = new Map(state.workers);
  const typeById = new Map(bots.map((bot) => [bot.id, bot.type]));
  const assignments = new Map();

  for (const [id, worker] of state.assignments) {
    if (typeById.has(id) && workers.get(worker) === typeById.get(id)) assignments.set(id, worker);
  }

  const load = new Map([...workers.keys()].map((worker) => [worker, 0]));
  for (const worker of assignments.values()) load.set(worker, load.get(worker) + 1);

  let nextWorker = Math.max(-1, ...workers.keys()) + 1;

  for (const { id, type } of bots) {
    if (assignments.has(id)) continue;

    const sameType = [...workers].filter(([, t]) => t === type).map(([worker]) => worker);
    sameType.sort((a, b) => load.get(a) - load.get(b) || a - b);

    let target = sameType[0];
    const full = target === undefined || load.get(target) >= maxPerWorker;
    if (full && sameType.length < maxWorkersPerType) {
      target = nextWorker++;
      workers.set(target, type);
      load.set(target, 0);
    }

    assignments.set(id, target);
    load.set(target, load.get(target) + 1);
  }

  const retired = [...workers.keys()].filter((worker) => load.get(worker) === 0);
  for (const worker of retired) workers.delete(worker);

  return { workers, assignments, retired };
}

module.exports = { assignBots };
