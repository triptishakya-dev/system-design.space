import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source = fs.readFileSync('app/topics/_lessons/part-02/building-blocks-data.ts', 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const exportsObject = {};
vm.runInNewContext(compiled, { exports: exportsObject });
const { buildingBlocks } = exportsObject;
const visualsSource = fs.readFileSync('app/topics/_lessons/part-02/building-blocks-visuals.ts', 'utf8');
const visualsCompiled = ts.transpileModule(visualsSource, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const visualsExports = {};
vm.runInNewContext(visualsCompiled, { exports: visualsExports });
const { buildingBlockVisuals } = visualsExports;
for (const [slug, lesson] of Object.entries(buildingBlocks)) test(`${slug} has valid scenario paths and interview levels`, () => {
  assert.ok(lesson.sections.length >= 4 && lesson.scenarios.length >= 2);
  assert.deepEqual(Array.from(new Set(lesson.questions.map(q => q.difficulty))).sort(), ['Easy', 'Hard', 'Medium']);
  for (const scenario of lesson.scenarios) {
    assert.ok(scenario.nodes.length >= 2 && scenario.tradeoff && scenario.steps.length >= 3);
    const visual = buildingBlockVisuals[slug]?.scenarios[scenario.name];
    assert.ok(visual?.outcome);
    assert.equal(visual.traces.length, scenario.steps.length);
    assert.ok(visual.traces.every(Boolean));
    assert.ok(scenario.nodes.every(node => buildingBlockVisuals[slug].nodes[node]));
    for (const step of scenario.steps) {
      assert.ok(step.title && step.detail && step.active.length);
      assert.ok(step.active.every(i => Number.isInteger(i) && i >= 0 && i < scenario.nodes.length));
    }
  }
});
