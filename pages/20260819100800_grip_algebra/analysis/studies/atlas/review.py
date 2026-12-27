"""Associate scoped check notes and source passages with their subjects."""
import re
from collections import defaultdict
from hashlib import sha256


def collect_reviews(rows,ids,root):
    coverage={}
    for row in rows('atlas/coverage.csv'):
        for q in ids(row['scope']):
            if q in coverage:
                raise ValueError('Repeated coverage '+q)
            coverage[q]=row
    links=defaultdict(list)
    for folder in (root,root/'limits'):
        for path in sorted(folder.glob('*.md')):
            for label,url in re.findall(r'\[([^\[\]\n]+)\]\((https://[^)#\s]+)',path.read_text()):
                links[url].append((str(path.relative_to(root)),label))
    notes={}
    for r in rows('atlas/sources.csv'):
        urls=[url for url in links if r['locator'] in url]
        if not urls:
            raise ValueError(r['locator'])
        for url in urls:
            if url in notes:
                raise ValueError(url)
            notes[url]=r
    return coverage,links,notes


def references(node,edge,document,links,notes,rows):
    editions={r["locator"]:r["key"] for r in rows("atlas/editions.csv")}
    for url,locations in sorted(links.items()):
        r=notes.get(url)
        physical=locations[0][0]=='limits/sources.md'
        if physical:
            continue
        key='web:'+sha256(url.encode()).hexdigest()[:12]
        origin,label=locations[0]
        body=r['review'] if r else 'Source lead. No new passage check recorded here.'
        node(key,'Cited passage' if r else 'Source lead',label,body,origin,url)
        for path,_ in locations:
            edge(document(path),key,'links to',path)
        for locator,book in editions.items():
            if locator in url:
                edge(key,'ref:'+book,'same work','atlas/editions.csv')
        if r:
            edge(r['record'],key,'source passage','atlas/sources.csv')
