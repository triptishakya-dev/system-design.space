import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const source = fs.readFileSync("app/topics/_lessons/part-02/dns-architecture/journey-model.ts", "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const exportsObject = {};
vm.runInNewContext(compiled, { exports: exportsObject });
const { scenarios, dnsJourney, packetPath } = exportsObject;
for (const [scenario] of scenarios) {
  test(`${scenario} has valid endpoints, descriptions and a client result`, () => {
    const steps = dnsJourney(scenario);
    assert.ok(steps.length >= 3);
    for (const step of steps) {
      assert.ok(step.name && step.title && step.explanation && step.trace);
      assert.ok(step.from >= 0 && step.from <= 4 && step.to >= 0 && step.to <= 4);
      const path = packetPath(step.from, step.to);
      if (step.from === step.to) assert.equal(path.length, 0);
      else {
        assert.ok(path.length === 2 || path.length === 4);
        for (let i = 1; i < path.length; i++) {
          assert.ok(path[i - 1].x === path[i].x || path[i - 1].y === path[i].y, "packets follow the diagram's horizontal and vertical tracks");
        }
      }
    }
    assert.equal(steps.at(-1).to, 0);
    if (scenario === "cached") assert.ok(steps.every(step => step.from <= 1 && step.to <= 1));
    if (scenario === "missing") assert.match(steps.at(-1).trace, /NXDOMAIN/);
    if (scenario === "timeout") assert.doesNotMatch(steps.at(-1).trace, /NXDOMAIN|192\.0\.2/);
    if (scenario === "alias") assert.ok(steps.some(step => step.trace.includes("CNAME")));
    if (scenario === "change") {
      assert.ok(steps.some(step => step.trace.includes("192.0.2.20")));
      const expiry = steps.findIndex(step => step.name === "Expiry");
      assert.equal(steps[expiry + 1].name, "Retry");
      assert.equal(steps[expiry + 1].from, 0);
      assert.equal(steps[expiry + 1].to, 1);
    }
  });
}


test("lookup query and referral directions match the visual endpoints", () => {
  for (const scenario of ["first", "expired", "alias", "missing", "timeout"]) {
    const steps = dnsJourney(scenario);
    for (const [name, from, to] of [["Root", 1, 2], ["Referral", 2, 1], ["TLD", 1, 3], ["Delegate", 3, 1], ["Authority", 1, 4]]) {
      const step = steps.find(item => item.name === name);
      assert.equal(step.from, from, `${scenario} ${name} source`);
      assert.equal(step.to, to, `${scenario} ${name} destination`);
    }
    assert.doesNotMatch(steps.find(step => step.name === "Root").trace, /referral/);
    assert.doesNotMatch(steps.find(step => step.name === "TLD").trace, /referral/);
  }
});
