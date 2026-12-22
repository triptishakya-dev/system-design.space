import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";
const source = fs.readFileSync("app/topics/_lessons/part-02/reverse-proxies/journey-model.ts", "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const exportsObject = {};
vm.runInNewContext(compiled, { exports: exportsObject });
const { scenarios, proxyJourney } = exportsObject;
for (const [scenario] of scenarios) {
  test(`${scenario} has valid journey steps`, () => {
    const steps = proxyJourney(scenario);
    assert.ok(steps.length >= 3);
    for (const step of steps) {
      assert.ok(step.name && step.title && step.explanation && step.trace && step.backend);
      assert.ok(step.from >= 0 && step.from <= 2 && step.to >= 0 && step.to <= 2);
      if (step.state === "Unavailable" && step.from !== step.to) assert.notEqual(step.to, 2, "new traffic must not go to the failed backend");
    }
    if (scenario === "cache") {
      const hit = steps.findIndex(step => step.name === "Hit");
      assert.ok(hit > 0);
      assert.equal(steps[hit].from, 1);
      assert.equal(steps[hit].to, 1);
      assert.equal(steps[hit + 1].to, 0);
    }
    if (scenario === "failure") assert.match(steps.at(-1).trace, /502/);
    if (scenario === "limit") { assert.match(steps.at(-1).trace, /429/); assert.ok(steps.every(step => step.from !== 2 && step.to !== 2)); }
    if (scenario === "tls") assert.match(steps.find(step => step.name === "Upstream").trace, /HTTPS/);
    if (scenario === "websocket") assert.match(steps.find(step => step.name === "Accept").trace, /101/);
    if (scenario === "path" || scenario === "host") assert.equal(steps.at(-1).to, 0);
  });
}


test("each scenario's animated endpoints follow its request and response steps", () => {
  const routes = {
    basic: [[0,1],[1,1],[1,2],[2,1],[1,0]],
    path: [[0,1],[1,1],[1,2],[2,1],[1,0],[0,1],[1,2],[2,1],[1,0]],
    host: [[0,1],[1,1],[1,2],[2,1],[1,0],[0,1],[1,2],[2,1],[1,0]],
    tls: [[0,1],[1,1],[1,2],[2,1],[1,0]],
    cache: [[0,1],[1,1],[1,2],[2,1],[1,0],[0,1],[1,1],[1,0]],
    failure: [[0,1],[1,2],[2,2],[1,0]],
    websocket: [[0,1],[1,2],[2,1],[1,0],[0,2]],
    limit: [[0,1],[1,1],[1,0]],
  };
  for (const [scenario, expected] of Object.entries(routes)) {
    const actual = Array.from(proxyJourney(scenario), step => [step.from, step.to]);
    assert.deepEqual(actual, expected, scenario);
  }
});

test("routing scenarios retain the selected service through its response", () => {
  for (const [scenario, second] of [["path", "Image service"], ["host", "Web service"]]) {
    const steps = proxyJourney(scenario);
    assert.equal(steps[4].backend, "API service");
    assert.equal(steps.at(-1).backend, second);
  }
});

test("proxy status labels match cache and rate-limit steps", () => {
  const cache = proxyJourney("cache");
  assert.equal(cache.find(step => step.name === "Miss").proxyState, "Cache miss");
  assert.equal(cache.find(step => step.name === "Store").proxyState, "Store response");
  assert.equal(cache.find(step => step.name === "Hit").proxyState, "Cache hit");
  assert.equal(proxyJourney("limit").find(step => step.name === "Check").proxyState, "Limit exceeded");
});
