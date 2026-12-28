import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source = fs.readFileSync('app/topics/_lessons/part-03/lld-data.ts', 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const exportsObject = {};
vm.runInNewContext(compiled, { exports: exportsObject });
const { lldLessons } = exportsObject;
const decisionSource = fs.readFileSync('app/topics/_lessons/part-03/lld-decisions.ts', 'utf8');
const decisionCompiled = ts.transpileModule(decisionSource, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const decisionExports = {};
vm.runInNewContext(decisionCompiled, { exports: decisionExports });
const { lldDecisions } = decisionExports;
test('all twelve LLD lessons are defined', () => assert.equal(Object.keys(lldLessons).length, 12));
for (const [slug, lesson] of Object.entries(lldLessons)) test(`${slug} has complete and valid design journeys`, () => {
  assert.ok(lesson.sections.length >= 4 && lesson.scenarios.length >= 2);
  assert.deepEqual(Array.from(new Set(lesson.questions.map(q => q.difficulty))).sort(), ['Easy', 'Hard', 'Medium']);
  assert.ok(lesson.questions.every(q => q.prompt && q.answer));
  for (const scenario of lesson.scenarios) {
    assert.ok(scenario.nodes.length >= 2 && scenario.outcome && scenario.tradeoff && scenario.steps.length >= 3);
    const decision = lldDecisions[slug]?.[scenario.name];
    assert.ok(decision?.prompt && decision.options.length === 2 && decision.feedback.length === 2);
    assert.ok(decision.options.every(Boolean) && decision.feedback.every(Boolean));
    assert.ok(decision.correct === 0 || decision.correct === 1);
    assert.ok(scenario.nodes.every(node => node.name && node.role));
    for (const step of scenario.steps) {
      assert.ok(step.title && step.text && step.trace && step.active.length);
      assert.ok(step.active.every(i => Number.isInteger(i) && i >= 0 && i < scenario.nodes.length));
    }
  }
});
