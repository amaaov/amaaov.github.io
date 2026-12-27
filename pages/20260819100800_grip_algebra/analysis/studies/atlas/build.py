"""Rebuild the two read-only views of the research registers."""
import csv
import json
import re
import sqlite3
import tempfile
from collections import Counter
from pathlib import Path
from urllib.parse import urlparse

HERE = Path(__file__).resolve().parent
STUDY = HERE.parent
PATTERN = r'\b([QHRL])(\d{2,})(?:[–-]([QHRL]?)(\d{2,}))?\b'


def rows(name):
    with (STUDY/name).open(encoding='utf-8',newline='') as source:
        yield from csv.DictReader(source)


def ids(text):
    for kind, a, end, b in re.findall(PATTERN,text):
        if (end and end!=kind) or (b and int(b)<int(a)):
            raise ValueError(text)
        for i in range(int(a),int(b or a)+1):
            yield f'{kind}{i:0{len(a)}d}'


def signals(questions, edges):
    mentions, uses = Counter(), Counter()
    docs = {q:set() for q in questions}
    for src,dst,kind,_,n in edges:
        if src in questions and kind=='mentioned in':
            mentions[src]+=n
            docs[src].add(dst)
        if src in questions and dst in questions and kind=='context for':
            uses[src]+=1
    return {q:(mentions[q],len(docs[q]),uses[q]) for q in questions}


def collect():
    from corpus import read
    nodes, edges = {}, set()

    def node(key,kind,title,body,origin,link=None):
        link = link or '../'+origin
        if key in nodes or not title or not body:
            raise ValueError(key)
        if not link.startswith('https://'):
            path = (HERE/link.split('#')[0]).resolve()
            if not path.is_relative_to(STUDY.parent) or not path.is_file():
                raise ValueError(link)
        elif not urlparse(link).hostname:
            raise ValueError(link)
        nodes[key] = (kind,title,body,origin,link)

    def edge(src,dst,kind,origin,n=1):
        if src==dst or not (STUDY/origin).is_file():
            raise ValueError((src,dst,origin))
        edges.add((src,dst,kind,origin,n))

    read(node,edge,rows,ids,STUDY)
    for src,dst,*_ in edges:
        if src not in nodes or dst not in nodes:
            raise ValueError((src,dst))
    q = {k for k,v in nodes.items() if v[0]=='Question'}
    if q!={a for a,_,kind,*_ in edges if kind=='next test'}:
        raise ValueError('Backlog coverage')
    return dict(version=1,nodes=dict(sorted(nodes.items())),edges=sorted(edges),
                signals=dict(sorted(signals(q,edges).items())))


def write(data,target):
    with sqlite3.connect(target/'atlas.sqlite') as db:
        db.executescript((HERE/'schema.sql').read_text())
        db.executemany('insert into node values(?,?,?,?,?,?)',
                       [(key,*v) for key,v in data['nodes'].items()])
        db.executemany('insert into edge values(?,?,?,?,?)',data['edges'])
        scores={q:(m,d,u) for q,m,d,u in db.execute('select * from attention')}
        if scores!=data['signals']:
            raise ValueError('Signal calculations disagree')
    db.close()
    payload=json.dumps(data,ensure_ascii=False,separators=(',',':'))
    (target/'records.js').write_text('window.holdingAtlas = '+payload+'\n',encoding='utf-8')


if __name__=='__main__':
    data=collect()
    with tempfile.TemporaryDirectory(dir=HERE) as tmp:
        write(data,Path(tmp))
        for file in Path(tmp).iterdir():
            file.replace(HERE/file.name)
    print(len(data['nodes']),'nodes,',len(data['edges']),'relations')
