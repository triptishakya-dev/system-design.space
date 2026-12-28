import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function load(name) {
  const source = fs.readFileSync(`app/topics/_lessons/part-01/${name}.ts`, 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const result = {};
  vm.runInNewContext(compiled, { exports: result });
  return result;
}
const { exercises } = load('fundamentals-exercises');
const { visuals } = load('fundamentals-visuals');

for (const [slug, exercise] of Object.entries(exercises)) {
  test(`${slug} has a valid diagram for every scenario and step`, () => {
    assert.equal(visuals[slug]?.length, exercise.scenarios.length);
    exercise.scenarios.forEach((scenario, index) => {
      const visual = visuals[slug][index];
      assert.equal(visual.active.length, scenario.steps.length);
      assert.ok(visual.nodes.length >= 2 && visual.takeaway && visual.limitation);
      assert.equal(new Set(visual.nodes.map(node => node.name)).size, visual.nodes.length);
      for (const node of visual.nodes) assert.ok(node.name && node.description);
      for (const active of visual.active) {
        assert.ok(active.length > 0);
        assert.ok(active.every(node => Number.isInteger(node) && node >= 0 && node < visual.nodes.length));
      }
    });
  });
}
