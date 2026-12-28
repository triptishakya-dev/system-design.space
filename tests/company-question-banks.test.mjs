import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';
const cache = new Map();
function load(file) {
  const filename = path.resolve(file.endsWith('.ts') ? file : `${file}.ts`);
  if (cache.has(filename)) return cache.get(filename);
  const exports = {};
  cache.set(filename, exports);
  const source = fs.readFileSync(filename, 'utf8');
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  vm.runInNewContext(code, { exports, require: (name) => {
    if (name.startsWith('@/')) return load(name.slice(2));
    if (name.startsWith('.')) return load(path.resolve(path.dirname(filename), name));
    throw new Error(`Unexpected dependency ${name}`);
  } });
  return exports;
}
const { getCompanyQuestionBank } = load('data/company-question-banks');
const { additionalReportedQuestions } = load('data/company-question-research');
const { answerImprovements } = load('data/company-answer-improvements');
const { academyTopics } = load('data/system-design-curriculum');
const topicSlugs = new Set(academyTopics.map(topic => topic.slug));
const companies = ['google','amazon','flipkart','atlassian','meta','uber'];
for (const company of companies) test(`${company} has 100 distinct, attributed and explained questions`, () => {
  const questions = getCompanyQuestionBank(company);
  assert.equal(questions.length, 100);
  assert.equal(new Set(questions.map(q => q.id)).size, 100);
  assert.equal(new Set(questions.map(q => q.prompt.toLowerCase().replace(/[^a-z0-9]+/g,''))).size, 100);
  assert.deepEqual(['Easy','Medium','Hard'].map(level => questions.filter(q => q.level === level).length), [30,40,30]);
  assert.deepEqual(Array.from(new Set(questions.map(q => q.category))).sort(), ['Behavioral','Coding','Low-level design','System design']);
  assert.equal(questions.filter(q => q.origin === 'Candidate-reported' || q.origin === 'Official example').length, 6);
  assert.equal(questions.filter(q => q.origin === 'Original practice').length, 94);
  for (const added of additionalReportedQuestions[company]) {
    const included = questions.find(q => q.prompt === added.prompt);
    assert.ok(included && included.origin === 'Candidate-reported' && included.source.url === added.source.url, `Missing attributed question: ${added.prompt}`);
  }
  assert.ok(questions.some(q => answerImprovements[q.id] && q.answer.includes(answerImprovements[q.id])));
  for (const question of questions) {
    assert.ok(question.prompt && question.answer.length >= 45 && question.context);
    if (question.origin !== 'Original practice') assert.ok(question.source?.title && /^https:\/\//.test(question.source.url));
    if (question.lesson) assert.ok(question.lesson.startsWith('/topics/') && topicSlugs.has(question.lesson.slice('/topics/'.length)));
  }
});
test('unknown companies have no question bank', () => assert.equal(getCompanyQuestionBank('unknown').length, 0));
