import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const initial = JSON.parse(readFileSync('docs/seo-competitor-inspections.json', 'utf8')).inspections;
const revisions = JSON.parse(readFileSync('docs/seo-source-revisions.json', 'utf8')).revisions;
const byPath = new Map(revisions.map(item => [item.path, item]));

test('every initially unavailable selection has an accessible replacement recorded', () => {
  const unavailable = initial.filter(item => item.status !== 'retrieved');
  assert.ok(unavailable.length > 0);
  for (const item of unavailable) {
    const replacement = byPath.get(item.path);
    assert.equal(replacement?.status, 'retrieved', item.path);
    assert.match(replacement.sourceUrl, /^https:\/\//, item.path);
    assert.notEqual(replacement.sourceUrl, item.url, item.path);
    assert.ok(replacement.sourceObservation && replacement.siteAssessment && replacement.action, item.path);
  }
});

test('branded editorial intent has no unrelated comparator', () => {
  const editorial = byPath.get('/editorial');
  assert.equal(editorial?.status, 'not-applicable');
  assert.equal(editorial.sourceUrl, '');
  assert.equal(byPath.size, revisions.length, 'duplicate revision paths');
});
