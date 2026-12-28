import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const source = fs.readFileSync('app/blog/_components/exercise-data.ts','utf8');
const compiled = ts.transpileModule(source, {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const result = {};
vm.runInNewContext(compiled, {exports:result});
const exercises = result.exercises;
test('each blog topic has an interactive journey', () => {
 assert.deepEqual(Object.keys(exercises).sort(), ['cache','idempotency','indexes','outbox','raft']);
});
for (const [topic, exercise] of Object.entries(exercises)) test(`${topic} scenarios have valid participants, states and decision feedback`, () => {
 assert.equal(exercise.nodes.length, 4);
 assert.ok(exercise.nodes.every(node => node.name && node.role));
 assert.equal(exercise.scenarios.length, 2);
 for (const [scenarioIndex, scenario] of exercise.scenarios.entries()) {
  assert.equal(scenario.steps.length, 3);
  assert.ok(scenario.name && scenario.outcome && scenario.tradeoff);
  for (const [stepIndex, step] of scenario.steps.entries()) {
   const links = result.exerciseLinks[topic][scenarioIndex][stepIndex];
   const validNode = node => typeof node === 'string' ? node.length > 0 : Number.isInteger(node) && node >= 0 && node < exercise.nodes.length;
   assert.ok(links.length && links.every(link => validNode(link.from) && (link.to === null || validNode(link.to))));
   assert.ok(step.title && step.text && step.interaction);
   assert.ok(step.active.length && step.active.every(index => Number.isInteger(index) && index >= 0 && index < exercise.nodes.length));
   assert.ok(step.state.length >= 2 && step.state.every(([key,value]) => key && value));
  }
 }
 assert.ok(exercise.question.prompt && exercise.question.choices.every(Boolean) && exercise.question.explanations.every(Boolean));
 assert.ok([0,1].includes(exercise.question.correct));
});

test('outbox broker transitions include the external broker', () => {
 assert.equal(result.exerciseLinks.outbox[1][1][0].to, 'Broker');
 assert.equal(result.exerciseLinks.outbox[1][2][1].from, 'Broker');
});
