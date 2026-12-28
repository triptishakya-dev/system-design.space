import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const source = fs.readFileSync('app/topics/_lessons/part-01/introduction-to-system-design/journey-model.ts', 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const exportsObject = {};
vm.runInNewContext(compiled, { exports: exportsObject });
const { scenarios, initialChoices, makeSteps } = exportsObject;
const ids = new Set(['customer', 'router', 'app', 'app2', 'cache', 'database']);
for (const [scenario] of scenarios) test(`${scenario} presents understandable steps with valid component states`, () => {
  for (const choices of [initialChoices, { scaling:'multiple', resilience:'two', reads:'cache', traffic:'sale', freshness:'fresh', budget:'larger' }]) {
    const steps = makeSteps(scenario, choices);
    assert.ok(steps.length >= 4);
    for (const step of steps) {
      assert.ok(step.name && step.title && step.explanation && step.path);
      assert.ok(step.active.length > 0 && step.active.every(id => ids.has(id)));
      assert.ok(Object.keys(step.status ?? {}).every(id => ids.has(id)));
    }
  }
});
test('choices change outcomes and retain shared-dependency and cache caveats', () => {
  const opts = { ...initialChoices };
  assert.match(makeSteps('traffic', opts)[2].title, /larger/);
  assert.match(makeSteps('traffic', { ...opts, scaling:'multiple' })[2].title, /another/);
  assert.match(makeSteps('failure', opts)[2].title, /no second/);
  assert.match(makeSteps('failure', { ...opts, resilience:'two' })[2].path, /Application B/);
  assert.match(makeSteps('failure', { ...opts, resilience:'two' }).at(-1).explanation, /database/);
  assert.match(makeSteps('cache', { ...opts, reads:'cache' }).at(-1).explanation, /stale/);
  assert.doesNotMatch(makeSteps('cache', opts).at(-1).explanation, /cached copy/);
  assert.match(makeSteps('requirements', { ...opts, traffic:'sale', freshness:'fresh', budget:'tight' }).at(-1).path, /Router/);
});
