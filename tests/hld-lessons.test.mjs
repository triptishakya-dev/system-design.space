import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source = fs.readFileSync('app/topics/_lessons/part-04/hld-data.ts', 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const exportsObject = {};
vm.runInNewContext(compiled, { exports: exportsObject });
const { hldLessons } = exportsObject;
const visualSource = fs.readFileSync('app/topics/_lessons/part-04/hld-visuals.ts', 'utf8');
const visualCompiled = ts.transpileModule(visualSource, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const visualExports = {};
vm.runInNewContext(visualCompiled, { exports: visualExports });
const { hldVisuals } = visualExports;
test('all fifteen HLD lessons are defined', () => assert.equal(Object.keys(hldLessons).length, 15));
for (const [slug, lesson] of Object.entries(hldLessons)) test(`${slug} has valid scenarios and interview levels`, () => {
  assert.ok(lesson.sections.length >= 4 && lesson.scenarios.length >= 2);
  assert.deepEqual(Array.from(new Set(lesson.questions.map(q => q.difficulty))).sort(), ['Easy', 'Hard', 'Medium']);
  assert.ok(lesson.questions.every(q => q.prompt && q.answer));
  for (const scenario of lesson.scenarios) {
    assert.ok(scenario.nodes.length >= 2 && scenario.outcome && scenario.tradeoff && scenario.steps.length >= 3);
    assert.ok(scenario.nodes.every(node => node.name && node.role));
    assert.ok(scenario.decision.prompt && scenario.decision.options.length === 2 && scenario.decision.feedback.length === 2);
    assert.ok(scenario.decision.options.every(Boolean) && scenario.decision.feedback.every(Boolean));
    assert.ok(scenario.decision.correct === 0 || scenario.decision.correct === 1);
    const paths = hldVisuals[slug]?.[scenario.name];
    assert.equal(paths?.length, scenario.steps.length);
    for (let index = 0; index < scenario.steps.length; index++) {
      const step = scenario.steps[index];
      const path = paths[index];
      assert.ok(path.label && path.note && ['flow', 'blocked', 'local'].includes(path.state));
      assert.ok(step.active.includes(path.from));
      if (path.to !== null) assert.ok(step.active.includes(path.to));
      assert.equal(path.state === 'local', path.to === null);
      assert.ok(step.title && step.text && step.trace && step.active.length);
      assert.ok(step.active.every(i => Number.isInteger(i) && i >= 0 && i < scenario.nodes.length));
    }
  }
});
