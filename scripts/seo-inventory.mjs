import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
function load(path) {
  const code = ts.transpileModule(readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const exports = {}; vm.runInNewContext(code, { exports }); return exports;
}
const { academyTopics } = load('data/system-design-curriculum.ts');
const { companyPrep } = load('data/companies.ts');
const lessons = academyTopics.map(topic => ({ path: `/topics/${topic.slug}`, cluster: topic.part, audience: topic.level.toLowerCase(), primaryTopic: topic.title, scope: topic.summary }));
const companies = companyPrep.map(company => ({ path: `/companies/${company.id}`, cluster: 'Company preparation', audience: 'interview candidates', primaryTopic: `${company.name} engineering interview preparation`, scope: company.summary }));
const articles = [
  ['transactional-outbox','Transactional outbox','Database and broker dual writes'],
  ['composite-indexes','Composite indexes','PostgreSQL index column order'],
  ['raft','Raft','Elections, log replication and recovery'],
  ['cache-stampede','Cache stampede','Concurrent misses and origin protection'],
  ['idempotency-keys','Idempotency keys','Safe retries and uncertain payment outcomes'],
].map(([slug,primaryTopic,scope]) => ({ path: `/blog/${slug}`, cluster:'Engineering articles', audience:'engineers', primaryTopic, scope }));
const main = [
  ['/','Site overview','System design education'], ['/academy','Academy','System design curriculum'], ['/companies','Company preparation','Interview preparation guides'], ['/blog','Engineering articles','Engineering articles'], ['/reels','Engineering videos','Short engineering videos'], ['/playground','Architecture playground','Interactive architecture diagrams'], ['/learning-paths','Learning paths','System design learning paths'], ['/learning-paths/beginner-to-advanced','Learning paths','Beginner to advanced system design'], ['/editorial','Editorial','About the editorial team']
].map(([path,cluster,primaryTopic])=>({ path,cluster,audience:'site visitors',primaryTopic,scope:'' }));
const rows = [...main,...lessons,...companies,...articles].map(row => {
  let query = row.primaryTopic.toLowerCase();
  let intent = 'Learn the topic and its practical trade-offs';
  if (row.cluster.includes('Case Studies')) { query += ' system design interview'; intent = 'Work through requirements, architecture, scaling and failure trade-offs'; }
  else if (row.cluster.includes('Low-Level')) { query += ' low level design examples'; intent = 'Understand the object design concept and apply it to an example'; }
  else if (row.cluster.includes('Fundamentals')) { query += ' explained'; intent = 'Learn the concept and how it fits into system design'; }
  else if (row.path.startsWith('/companies/')) { query = `${row.primaryTopic.toLowerCase()} questions`; intent = 'Prepare for a company-specific engineering interview'; }
  else if (row.path.startsWith('/blog/')) { query = `${row.primaryTopic.toLowerCase()} explained`; intent = 'Understand or solve a specific engineering problem'; }
  else if (row.path.startsWith('/topics/')) query += ' architecture explained';
  else intent = 'Navigate to the appropriate site resource';
  const staticQueries = {'/':'system design interview preparation', '/academy':'system design course topics', '/companies':'software engineering company interview preparation', '/blog':'system design engineering blog', '/reels':'system design short videos', '/playground':'system design architecture diagram playground', '/learning-paths':'system design learning paths', '/learning-paths/beginner-to-advanced':'system design learning roadmap for beginners', '/editorial':'system design space editorial team', '/blog/raft':'raft consensus algorithm explained'};
  return {...row, candidateQuery:staticQueries[row.path] ?? query, searchIntent:intent};
});
console.log(JSON.stringify(rows, null, 2));
