import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';

const origin = process.env.SEO_AUDIT_ORIGIN || 'http://localhost:3100';
const canonicalOrigin = 'https://www.systemdesign.space';
function load(path) {
  const code=ts.transpileModule(readFileSync(path,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
  const exports={}; vm.runInNewContext(code,{exports}); return exports;
}
const {academyTopics} = load('data/system-design-curriculum.ts');
const {companyPrep} = load('data/companies.ts');
const pending = [];
const paths = ['/','/academy','/companies','/playground','/blog','/reels','/learning-paths','/learning-paths/beginner-to-advanced','/editorial',
 ...academyTopics.filter(topic=>!pending.includes(topic.slug)).map(topic=>`/topics/${topic.slug}`),
 ...companyPrep.map(company=>`/companies/${company.id}`),...['transactional-outbox','composite-indexes','raft','cache-stampede','idempotency-keys'].map(slug=>`/blog/${slug}`)];
const attributes=tag=>Object.fromEntries([...tag.matchAll(/([\w:-]+)="([^"]*)"/g)].map(match=>[match[1],match[2]]));
const fetchPage=async path=>{const response=await fetch(origin+path,{headers:{'User-Agent':'Googlebot'},redirect:'manual'});return {status:response.status,body:await response.text(),headers:response.headers};};
const siteMap=await fetchPage('/sitemap.xml'); assert.equal(siteMap.status,200);
const urls=[...siteMap.body.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match=>match[1]);
const normalize=value=>new URL(value).href;
assert.equal(new Set(urls).size,urls.length,'duplicate sitemap URLs');
assert.deepEqual([...urls].map(normalize).sort(),paths.map(path=>normalize(canonicalOrigin+path)).sort(),'sitemap differs from expected public pages');
const robots=await fetchPage('/robots.txt');assert.equal(robots.status,200);assert.ok(robots.body.includes(`Sitemap: ${canonicalOrigin}/sitemap.xml`), 'robots sitemap host');
const descriptions = new Map(); const titles = new Map(); const internalLinks = new Set(); const failures=[]; let next=0;
async function worker(){ while(next<paths.length){ const path=paths[next++]; try {
 const {status,body,headers}=await fetchPage(path); assert.equal(status,200,`${path}: HTTP status (without redirects)`);
 assert.doesNotMatch(headers.get('x-robots-tag') || '', /noindex/i, `${path}: X-Robots-Tag`);
 const tags=[...body.matchAll(/<(?:meta|link)\b[^>]*>/g)].map(match=>attributes(match[0]));
 for (const match of body.matchAll(/<a\b[^>]*\bhref="([^"]+)"/g)) { const url = new URL(match[1].replace(/&amp;/g, '&'), canonicalOrigin + path); if (url.origin === canonicalOrigin) internalLinks.add(url.pathname + url.search); }
 const canonical=tags.find(tag=>tag.rel==='canonical')?.href;
 assert.equal(normalize(canonical),normalize(canonicalOrigin+path),`${path}: canonical`);
 const meta=name=>tags.find(tag=>tag.name===name)?.content;
 const og=name=>tags.find(tag=>tag.property===name)?.content;
 const description=meta('description');assert.ok(description && description.length>=45,`${path}: description`);
 assert.doesNotMatch(meta('robots')||'',/noindex/i,`${path}: unexpected noindex`);
 const title=body.match(/<title>([^<]+)<\/title>/)?.[1]; assert.ok(title,`${path}: title`);
 assert.ok(!titles.has(title), `${path}: duplicate title with ${titles.get(title)}`); titles.set(title,path);
 assert.equal(og('og:description'),description,`${path}: social description`);
 assert.equal(normalize(og('og:url')),normalize(canonicalOrigin+path),`${path}: social URL`);
 assert.equal(meta('twitter:card'),'summary_large_image',`${path}: social card`);
 const imagePath = path === '/' ? '/social/home' : `/social${path}`;
 assert.equal(og('og:image'),`${canonicalOrigin}${imagePath}`,`${path}: social image`);
 assert.equal(meta('twitter:image'),`${canonicalOrigin}${imagePath}`,`${path}: Twitter image`);
 const image = await fetch(origin + imagePath); assert.equal(image.status, 200, `${path}: social image status`); assert.match(image.headers.get('content-type'), /^image\/png/, `${path}: social image type`);
 assert.ok(!descriptions.has(description),`${path}: duplicate description with ${descriptions.get(description)}`);descriptions.set(description,path);
 const schemas=[...body.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map(match=>JSON.parse(match[1]));
 if(path.startsWith('/topics/')||path.startsWith('/companies/')||path==='/learning-paths/beginner-to-advanced'||path.startsWith('/blog/')) assert.ok(schemas.some(schema=>schema['@type']==='BreadcrumbList'),`${path}: breadcrumb data`);
 for (const schema of schemas.filter(schema=>schema['@type']==='BreadcrumbList')) for (const item of schema.itemListElement) assert.equal(new URL(item.item).origin,canonicalOrigin,`${path}: breadcrumb host`);
 if(path.startsWith('/blog/')) { const article=schemas.find(schema=>schema['@type']==='BlogPosting'); assert.ok(article,`${path}: article data`); assert.equal(article.author?.url, `${canonicalOrigin}/editorial`, `${path}: editorial profile`); }
 assert.ok(body.match(/<h1\b[^>]*>/), `${path}: missing H1`);
 if(path.startsWith('/topics/')) assert.doesNotMatch(body, /<h1[^>]*id="topic-loading-title"/, `${path}: loading fallback as H1`);
 assert.doesNotMatch(body,/Lesson page <em>coming soon<\/em>/, `${path}: placeholder content`);
 } catch(error){failures.push(`${path}: ${error.message}`);} }}
await Promise.all(Array.from({length:8},()=>worker()));
for (const link of internalLinks) { const page = await fetchPage(link); if (page.status !== 200) failures.push(`${link}: internal link returned ${page.status}`); }
for (const slug of pending) { const page=await fetchPage(`/topics/${slug}`); assert.equal(page.status,200); assert.match(page.body,/<meta name="robots" content="noindex, follow"/); }
for (const path of ['/algorithms','/topics/not-a-real-lesson','/companies/not-a-real-company']) {const page=await fetchPage(path);assert.equal(page.status,404,`${path}: expected not found`);}
const image=await fetch(origin+'/opengraph-image');assert.equal(image.status,200);assert.match(image.headers.get('content-type'),/^image\/png/);
if(failures.length){console.error(failures.join('\n'));process.exitCode=1;}else console.log(`Verified ${paths.length} indexable pages, ${pending.length} noindex placeholders, robots, sitemap, images, structured data, ${internalLinks.size} internal destinations and 404 routes.`);
