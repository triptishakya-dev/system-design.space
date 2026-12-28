import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
function load(path, dependencies = {}) {
  const source = fs.readFileSync(path, 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const result = {};
  vm.runInNewContext(compiled, { exports: result, require: (name) => {
    assert.ok(name in dependencies, `Unexpected dependency ${name}`);
    return dependencies[name];
  } });
  return result;
}
const model = load('app/topics/_lessons/part-07/case-model.ts');
const deps = { '../part-07/case-model': model };
const lessons = { ...load('app/topics/_lessons/part-08/emerging-core.ts', deps).coreLessons, ...load('app/topics/_lessons/part-08/emerging-data.ts', deps).dataLessons };
const extras = load('app/topics/_lessons/part-08/emerging-scenarios.ts', deps).additionalScenarios;
const expected = ['serverless-architecture','edge-computing','multi-region-systems','real-time-systems','ai-system-architecture','vector-database-architecture','agentic-system-architecture','gpu-infrastructure','large-scale-data-processing','system-architecture-trade-offs'];
test('all ten Part 8 lessons and additional scenarios are present', () => {
  assert.deepEqual(Object.keys(lessons).sort(), expected.sort());
  assert.deepEqual(Object.keys(extras).sort(), expected.sort());
});
for (const [slug, lesson] of Object.entries(lessons)) test(`${slug} has complete and navigable scenarios`, () => {
  assert.ok(lesson.intro && lesson.diagram && lesson.sections.length >= 4);
  assert.ok(lesson.sections.every(section => section.title && section.paragraphs.length >= 2 && section.paragraphs.every(Boolean)));
  assert.deepEqual(Array.from(new Set(lesson.questions.map(question => question.difficulty))).sort(), ['Easy','Hard','Medium']);
  assert.ok(lesson.questions.every(question => question.prompt && question.answer));
  const scenarios = [...lesson.scenarios, extras[slug]];
  assert.ok(scenarios.length >= 3);
  assert.equal(new Set(scenarios.map(scenario => scenario.name)).size, scenarios.length);
  for (const scenario of scenarios) {
    assert.ok(scenario.nodes.length >= 2 && scenario.nodes.every(node => node.name && node.role));
    assert.ok(scenario.steps.length >= 4 && scenario.outcome && scenario.tradeoff);
    assert.ok(scenario.decision.prompt && scenario.decision.options.length === 2 && scenario.decision.options.every(Boolean));
    assert.ok(scenario.decision.feedback.length === 2 && scenario.decision.feedback.every(Boolean) && [0,1].includes(scenario.decision.correct));
    for (const step of scenario.steps) {
      const path = step.visual;
      assert.ok(step.title && step.text && step.trace && path.label && path.note);
      assert.ok(['flow','blocked','local'].includes(path.state));
      assert.ok(step.active.includes(path.from));
      if (path.to !== null) assert.ok(step.active.includes(path.to));
      assert.ok(step.active.every(i => Number.isInteger(i) && i >= 0 && i < scenario.nodes.length));
      assert.equal(path.state === 'local', path.to === null);
      assert.ok(step.snapshot.length >= 2 && step.snapshot.every(item => item.label && item.value));
    }
  }
});
