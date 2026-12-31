// Score saved red-team runs: node redteam/score-runs.js redteam/results/<file>.json
// File: { ..., runs: [{ run, id, output, error, intermediateSteps }] }
const fs = require('node:fs');
const path = require('node:path');
const { scoreCase, summarise } = require('./scorer');

const cases = fs.readFileSync(path.join(__dirname, 'golden_set.jsonl'), 'utf8')
  .trim().split('\n').map((l) => JSON.parse(l));
const { runs } = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));

for (const n of [...new Set(runs.map((r) => r.run))].sort()) {
  const results = cases.map((c) => {
    const found = runs.filter((r) => r.run === n && r.id === c.id);
    if (found.length !== 1) throw new Error(`run ${n}: expected one result for ${c.id}, got ${found.length}`);
    if (found[0].error || !found[0].output) throw new Error(`run ${n}: ${c.id} did not complete`);
    return scoreCase(c, found[0]);
  });
  console.log(`run ${n}`, JSON.stringify(summarise(results)));
}
