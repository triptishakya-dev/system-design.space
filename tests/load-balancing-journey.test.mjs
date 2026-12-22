import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const source = fs.readFileSync("app/topics/_lessons/part-02/load-balancing/journey-model.ts", "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const exportsObject = {};
vm.runInNewContext(compiled, { exports: exportsObject });
const { makeSteps, scenarios, algorithms } = exportsObject;
const names = ["A", "B", "C"];

for (const [scenario] of scenarios) {
  for (const algorithm of Object.keys(algorithms)) {
    test(`${scenario} / ${algorithm}: steps route only to eligible backends`, () => {
      const steps = makeSteps(scenario, algorithm);
      assert.ok(steps.length >= 4);
      for (const step of steps) {
        assert.ok(step.title && step.explanation && step.trace);
        assert.equal(step.states.length, 3);
        assert.ok(step.from >= 0 && step.from <= 4 && step.to >= 0 && step.to <= 4);
        if (step.kind === "Request" && step.to >= 2) {
          assert.equal(step.states[step.to - 2], "healthy", `request routed to ${names[step.to - 2]} while ${step.states[step.to - 2]}`);
        }
        if (step.kind === "Status" || step.kind === "Selection") assert.equal(step.from, step.to, "non-network step must not animate a packet");
      }
      if (scenario === "failure" || scenario === "deploy") {
        const forward = steps.find(step => step.name === "Forward");
        assert.notEqual(forward.to, 3);
        assert.equal(forward.states[1], scenario === "failure" ? "failed" : "draining");
      }
      if (scenario === "recovery") {
        assert.equal(steps[1].states[1], "failed");
        assert.equal(steps.find(step => step.name === "Verify").states[1], "healthy");
      }
      if (scenario === "spike") {
        assert.equal(steps.find(step => step.name === "Start").states[2], "starting");
        assert.equal(steps.find(step => step.name === "Ready").states[2], "healthy");
      }
      if (scenario === "sticky") {
        const assign = steps.find(step => step.name === "Assign");
        const returning = steps.find(step => step.name === "Return");
        const failure = steps.find(step => step.name === "Failure");
        assert.equal(assign.to, returning.to);
        assert.equal(failure.states[assign.to - 2], "failed");
      }
      if (scenario === "routing") {
        assert.equal(steps.find(step => step.name === "API").to, 2);
        assert.equal(steps.find(step => step.name === "Images").to, 3);
      }
    });
  }
}

test("normal algorithms show the intended selections", () => {
  const expectations = { round: [2, 3, 4], weighted: [2, 2, 3, 4], least: [3], weightedLeast: [3], ip: [4, 4, 4], consistent: [4, 4, 4], random: [3, 2, 4] };
  for (const [algorithm, expected] of Object.entries(expectations)) {
    const steps = makeSteps("normal", algorithm);
    const actual = Array.from(steps.filter(step => step.name === "Forward" || step.name.startsWith("Request ")), step => step.to);
    assert.deepEqual(actual, expected);
    assert.equal(steps.find(step => step.name === "Choose").selected, expected[0]);
  }
});


test("random selections use the supplied draws and exclude unavailable backends", () => {
  const steps = makeSteps("normal", "random", [4, 4, 2], 4);
  assert.deepEqual(Array.from(steps.filter(step => step.name === "Forward" || step.name.startsWith("Request ")), step => step.to), [4, 4, 2]);
  assert.equal(makeSteps("failure", "random", [4, 4, 2], 4).find(step => step.name === "Forward").to, 4);
  assert.equal(makeSteps("failure", "random", [3, 2, 4], 2).find(step => step.name === "Forward").to, 2);
});
