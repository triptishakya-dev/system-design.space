import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

function load(name, dependencies = {}) {
  const source = fs.readFileSync(`app/topics/_lessons/part-07/${name}.ts`, 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const result = {};
  vm.runInNewContext(compiled, { exports: result, require: (path) => {
    assert.ok(path in dependencies, `Unexpected dependency ${path}`);
    return dependencies[path];
  } });
  return result;
}
const model = load('case-model');
const deps = { './case-model': model };
const lessons = Object.assign({}, load('cases-foundations', deps).foundations, load('cases-content', deps).content, load('cases-realtime', deps).realtime, load('cases-commerce', deps).commerce);
const extras = load('cases-extra', deps).extraScenarios;
const deep = load('cases-deep', deps).deepScenarios;
const expected = ['design-a-url-shortener','design-whatsapp','design-netflix','design-youtube','design-instagram','design-uber','design-amazon-e-commerce','design-a-notification-system','design-a-search-engine','design-google-drive','design-a-payment-gateway','design-real-time-location-tracking','design-a-rate-limiter','design-a-logging-system','design-an-ai-inference-platform'];
test('all fifteen planned case studies are present', () => {
  assert.deepEqual(Object.keys(lessons).sort(), expected.sort());
  assert.ok(Object.keys(extras).every(slug => slug in lessons));
  assert.deepEqual(Object.keys(deep).sort(), expected.sort());
});
for (const [slug, lesson] of Object.entries(lessons)) test(`${slug} has complete, navigable scenarios`, () => {
  assert.ok(lesson.intro && lesson.diagram && lesson.sections.length >= 4);
  assert.ok(lesson.sections.every(section => section.title && section.paragraphs.length >= 2 && section.paragraphs.every(Boolean)));
  assert.deepEqual(Array.from(new Set(lesson.questions.map(q => q.difficulty))).sort(), ['Easy', 'Hard', 'Medium']);
  assert.ok(lesson.questions.every(q => q.prompt && q.answer));
  const scenarios = [...lesson.scenarios, ...(extras[slug] ?? []), deep[slug]];
  assert.ok(deep[slug].steps.length >= 4);
  assert.ok(scenarios.length >= 2);
  assert.equal(new Set(scenarios.map(s => s.name)).size, scenarios.length);
  for (const scenario of scenarios) {
    assert.ok(scenario.nodes.length >= 2 && scenario.steps.length >= 3 && scenario.outcome && scenario.tradeoff);
    assert.ok(scenario.nodes.every(node => node.name && node.role));
    assert.ok(scenario.decision.prompt && scenario.decision.options.every(Boolean) && scenario.decision.feedback.every(Boolean));
    assert.ok([0, 1].includes(scenario.decision.correct));
    for (const step of scenario.steps) {
      const path = step.visual;
      assert.ok(step.title && step.text && step.trace && path.label && path.note);
      assert.ok(['flow', 'blocked', 'local'].includes(path.state));
      assert.ok(step.active.includes(path.from));
      if (path.to !== null) assert.ok(step.active.includes(path.to));
      assert.ok(step.active.every(i => Number.isInteger(i) && i >= 0 && i < scenario.nodes.length));
      assert.equal(path.state === 'local', path.to === null);
      assert.ok(step.snapshot.length >= 2 && step.snapshot.every(item => item.label && item.value));
    }
  }
});
