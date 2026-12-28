import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
function load(path) {
  const source = fs.readFileSync(path, 'utf8');
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const exports = {};
  vm.runInNewContext(compiled, { exports });
  return exports;
}
const { companyPrep } = load('data/companies.ts');
const { companyGuides } = load('data/company-guides.ts');
const { academyTopics } = load('data/system-design-curriculum.ts');
const slugs = new Set(academyTopics.map(topic => topic.slug));
test('every directory company has exactly one guide', () => {
  assert.deepEqual(Object.keys(companyGuides).sort(), Array.from(companyPrep, company => company.id).sort());
});
for (const [id, guide] of Object.entries(companyGuides)) test(`${id} has attributed evidence and usable preparation`, () => {
  assert.ok(guide.scope && guide.evidence.length >= 2 && guide.sources.length >= 2);
  assert.ok(guide.evidence.every(item => item.text && Number.isInteger(item.source) && item.source >= 0 && item.source < guide.sources.length));
  assert.ok(guide.sources.every(source => source.title && source.note && /^https:\/\//.test(source.url) && ['Official','Independent summary','Third-party-hosted copy'].includes(source.kind)));
  assert.ok(guide.preparation.length >= 3 && guide.preparation.every(item => item.title && item.text));
  assert.deepEqual(Array.from(new Set(guide.questions.map(item => item.level))).sort(), ['Easy','Hard','Medium']);
  assert.ok(guide.questions.length >= 4 && guide.questions.every(item => item.category && item.prompt && item.answer));
  assert.ok(guide.checklist.length >= 4 && guide.checklist.every(Boolean));
  assert.ok(guide.related.length >= 3 && guide.related.every(item => item.title && item.reason && item.href.startsWith('/topics/') && slugs.has(item.href.slice('/topics/'.length))));
});
