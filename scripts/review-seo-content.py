#!/usr/bin/env python3
"""Snapshot page-level intent evidence from the running production build.

Candidate queries are editorial hypotheses, not search volume or rankings. The
output is a surface audit; it does not assert every claim has been fact checked.
"""
import concurrent.futures
import csv
from html.parser import HTMLParser
import json
import os
import subprocess
import sys
import urllib.request

ORIGIN = os.environ.get('SEO_AUDIT_ORIGIN', 'http://localhost:3101').rstrip('/')
class Snapshot(HTMLParser):
    def __init__(self):
        super().__init__(); self.hidden = 0; self.tag = None; self.buffer = []; self.h1 = []; self.h2 = []; self.p = []; self.meta = ''
    def handle_starttag(self, tag, attrs):
        if self.tag and tag == 'br': self.buffer.append(' ')
        if tag in ('script', 'style', 'svg'): self.hidden += 1
        if tag == 'meta':
            values = dict(attrs)
            if values.get('name') == 'description': self.meta = values.get('content', '')
        if not self.hidden and tag in ('h1','h2','p') and self.tag is None: self.tag=tag; self.buffer=[]
    def handle_endtag(self, tag):
        if tag in ('script', 'style', 'svg'): self.hidden=max(0,self.hidden-1)
        if self.tag == tag:
            value=' '.join(''.join(self.buffer).split())
            if value: getattr(self, tag).append(value)
            self.tag=None
    def handle_data(self, value):
        if self.tag and not self.hidden: self.buffer.append(value)
def review(row):
    request=urllib.request.Request(ORIGIN+row['path'],headers={'User-Agent':'Googlebot'})
    with urllib.request.urlopen(request,timeout=30) as response: html=response.read().decode('utf-8')
    snapshot=Snapshot(); snapshot.feed(html)
    h1=' | '.join(snapshot.h1)
    # Exclude global navigation and exercise headings from the compact evidence.
    excluded={'Explore','Learn','Get started','On this page','Journey so far','Interview questions','Suggested System Design topics','Related engineering articles','In this article'}
    sections=[value for value in snapshot.h2 if value not in excluded and not value.startswith('Explore the ')]
    return {'path':row['path'],'cluster':row['cluster'],'candidate_query':row['candidateQuery'],
        'search_intent':row['searchIntent'],'expected_scope':row['scope'],'rendered_h1':h1,
        'visible_section_headings':' | '.join(sections[:8]),'meta_description':snapshot.meta,
        'sample_page_copy':' | '.join(value for value in snapshot.p if len(value)>55 and not value.startswith(('A complete space to learn system design','Preparing the lesson for you.')))[:400]}

def main():
    rows=json.loads(subprocess.check_output(['node','scripts/seo-inventory.mjs'],text=True))
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool: output=list(pool.map(review,rows))
    writer=csv.DictWriter(sys.stdout,fieldnames=list(output[0])); writer.writeheader(); writer.writerows(output)
if __name__=='__main__': main()
