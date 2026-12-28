import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source = fs.readFileSync('app/topics/_lessons/part-06/infrastructure-data.ts', 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const exportsObject = {};
vm.runInNewContext(compiled, { exports: exportsObject });
const { infrastructureLessons } = exportsObject;
const extraSource = fs.readFileSync('app/topics/_lessons/part-06/infrastructure-scenarios.ts', 'utf8');
const extraCompiled = ts.transpileModule(extraSource, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const extraExports = {};
vm.runInNewContext(extraCompiled, { exports: extraExports });
const { infrastructureExtraScenarios } = extraExports;
test('all ten requested infrastructure lessons are defined', () => assert.equal(Object.keys(infrastructureLessons).length, 10));
for (const [slug, lesson] of Object.entries(infrastructureLessons)) test(`${slug} has complete and valid journeys`, () => {
  assert.ok(lesson.sections.length >= 4 && lesson.scenarios.length >= 2);
  assert.deepEqual(Array.from(new Set(lesson.questions.map(q => q.difficulty))).sort(), ['Easy', 'Hard', 'Medium']);
  assert.ok(lesson.questions.every(q => q.prompt && q.answer));
  const extra = infrastructureExtraScenarios[slug];
  assert.ok(extra && extra.steps.length >= 4);
  const scenarios = [...lesson.scenarios, extra];
  assert.equal(new Set(scenarios.map(scenario => scenario.name)).size, scenarios.length);
  for (const scenario of scenarios) {
    assert.ok(scenario.nodes.length >= 2 && scenario.outcome && scenario.tradeoff && scenario.steps.length >= 3);
    assert.ok(scenario.nodes.every(node => node.name && node.role));
    assert.ok(scenario.decision.prompt && scenario.decision.options.length === 2 && scenario.decision.feedback.length === 2);
    assert.ok(scenario.decision.options.every(Boolean) && scenario.decision.feedback.every(Boolean));
    assert.ok(scenario.decision.correct === 0 || scenario.decision.correct === 1);
    for (const step of scenario.steps) {
      const path = step.visual;
      assert.ok(step.title && step.text && step.trace && step.active.length && path.label && path.note);
      assert.ok(['flow', 'blocked', 'local'].includes(path.state));
      assert.ok(step.active.includes(path.from));
      if (path.to !== null) assert.ok(step.active.includes(path.to));
      assert.ok(step.active.every(i => Number.isInteger(i) && i >= 0 && i < scenario.nodes.length));
      assert.equal(path.state === 'local', path.to === null);
      assert.ok(step.snapshot.length >= 2 && step.snapshot.every(item => item.label && item.value));
    }
  }
});
