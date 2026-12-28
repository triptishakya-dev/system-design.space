#!/usr/bin/env python3
"""Combine page, query, and source snapshots without inferring search rankings."""
import csv
import json
import sys

with open('docs/seo-page-intent-inventory.csv', encoding='utf-8', newline='') as file:
    pages = list(csv.DictReader(file))
with open('docs/seo-serp-observations.json', encoding='utf-8') as file:
    searches = json.load(file)['searches']
with open('docs/seo-competitor-inspections.json', encoding='utf-8') as file:
    sources = {item['path']: item for item in json.load(file)['inspections']}
with open('docs/seo-source-revisions.json', encoding='utf-8') as file:
    revisions = {item['path']: item for item in json.load(file)['revisions']}
changes = {
  '/topics/real-time-systems': 'Implemented: distinguish live web applications from hard real-time deadlines; clarify description and add protocol references.',
  '/topics/container-architecture': 'Implemented: distinguish Docker from Kubernetes orchestration and add official references.',
  '/topics/design-a-rate-limiter': 'Implemented: add a Redis token-bucket example, failure caveats and references.',
  '/topics/design-an-ai-inference-platform': 'Implemented: clarify serving, GPU scheduling, batching and failures in the description.',
  '/topics/database-indexing': 'Implemented: clarify B-trees, composite indexes, query plans and write costs in the description.',
  '/topics/distributed-coordination': 'Implemented: clarify leases, fencing and stale-owner failures in the description.',
  '/topics/message-delivery-guarantees': 'Implemented: clarify delivery guarantees, acknowledgements and idempotent effects in the description.',
  '/blog/composite-indexes': 'Implemented: identify PostgreSQL and column order in the search title.',
}
ambiguous = {
  '/editorial': 'Branded/navigational query returned unrelated organizations; selected result is not a meaningful competitor.',
  '/companies': 'Broad directory query yielded a generic preparation product; compare company-specific guides separately.',
  '/blog': 'Broad query yielded an about page; compare individual article queries separately.',
  '/topics/real-time-systems': 'Broad query mixes real-time operating systems and live web applications; refined query targets live web transports.',
  '/blog/composite-indexes': 'Broad query mixed financial composite indices and database indexes; refined query targets PostgreSQL.',
}
output=[]
for page in pages:
    path=page['path']; page_searches=[item for item in searches if item['path']==path]
    previous=sources[path]; revision=revisions.get(path)
    source = ({'title': revision['sourceTitle'], 'url': revision['sourceUrl'], 'status': revision['status'], 'visibleTerms': []} if revision else previous)
    note=changes.get(path, 'Retained existing content after scope and heading review; verify technical claims and reader outcomes during editorial review.')
    if path.startswith('/companies/'):
        note='Implemented: description identifies sourced guidance, candidate reports and original questions. Preserve interview-process caveats.'
    if revision: note = revision['action']
    elif source['status'] != 'retrieved': note += ' Selected external source unavailable; use the other discovery links before comparison.'
    if path in ambiguous and not revision: note += ' ' + ambiguous[path]
    output.append({
      'path':path, 'primary_query':page['candidate_query'],
      'refined_queries':' | '.join(item['query'] for item in page_searches[1:]),
      'follow_up_query':revision['followUpQuery'] if revision else '',
      'reader_intent':page['search_intent'], 'expected_scope':page['expected_scope'],
      'site_h1':page['rendered_h1'], 'site_sections':page['visible_section_headings'],
      'site_copy_sample':page['sample_page_copy'], 'site_description':page['meta_description'],
      'selected_source':source.get('title',''), 'selected_source_url':source.get('url',''),
      'source_retrieval':source['status'],
      'source_type':revision['sourceType'] if revision else 'original selected result',
      'previous_source_url':previous.get('url','') if revision else '',
      'source_observation':revision['sourceObservation'] if revision else '',
      'site_assessment':revision['siteAssessment'] if revision else '',
      'source_terms_in_returned_text':' | '.join(source.get('visibleTerms',[])),
      'discovery_source_urls':'' if revision and revision['status'] == 'not-applicable' else ' | '.join(hit['url'] for query in page_searches for hit in query.get('hits',[])[:2]),
      'assessment_and_action':note,
    })
writer=csv.DictWriter(sys.stdout,fieldnames=list(output[0]));writer.writeheader();writer.writerows(output)
