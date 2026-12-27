"""Read the labelled records, not an inferred graph of title similarities."""
import re
from collections import Counter


def plain(text):
    return re.sub(r'\[([^]]+)\]\([^)]+\)',r'\1',text).replace('`','').strip()


def read(node,edge,rows,ids,root):
    def text(name):
        return (root/name).read_text(encoding='utf-8')

    from review import collect_reviews,references
    coverage,links,notes=collect_reviews(rows,ids,root)
    documents={}
    def document(path):
        path=str(path)
        key='file:'+('analysis/' if path=='../README.md' else '')+path.removeprefix('../')
        if key in documents:
            if documents[key]!=path:
                raise ValueError(path)
            return key
        documents[key]=path
        if path.endswith('.md'):
            title=plain(re.search(r'^# (.+)',text(path),re.M)[1])
            kind='Study'
        elif path.endswith('.lean'):
            title=path.split('/')[-1]
            kind='Lean'
        else:
            title=path.split('/')[-1]
            kind='Artifact'
        node(key,kind,title,path,path)
        return key

    def files(pattern):
        return [p.relative_to(root).as_posix() for p in sorted(root.glob(pattern))]

    for path in (files('*.md')+files('limits/*.md')+files('../*.md')+
                 files('../results/*.md')+files('../lean/*.md')+files('../lean/validation/**/*.md')+
                 files('../lean/Juggling/*.lean')+files('checks/*.lean')+
                 files('../results/*.csv')+files('*.json')+['../lean/Juggling.lean','../lean/Checks.lean','../scenarios.csv','../siteswap_protocols.csv']+files('checks/*.rb')+files('checks/*.jl')+files('*.txt')+
                 files('../lean/validation/**/*.json')):
        if '/.lake/' not in path:
            document(path)
    for path in files('../results/*.csv'):
        edge(document(path),document('../results/assessment.md'),'battery output','../README.md')
    for path in files('../lean/Juggling/*.lean')+['../lean/Juggling.lean']:
        for name in re.findall(r'^import Juggling\.(\w+)',text(path),re.M):
            edge(document('../lean/Juggling/'+name+'.lean'),document(path),'imported by',path)
    for path in files('*.md')+files('limits/*.md'):
        if path in ('README.md','open-results.md','verification.md','backlog.md','limits/catalogue.md'):
            continue
        prose=re.sub(r'(?ms)^(~~~|```).*?^\1.*?$','',text(path))
        prose=re.sub(r'\]\([^)]+\)',']',prose)
        for key,n in Counter(ids(prose)).items():
            edge(key,document(path),'mentioned in',path,n)

    for r in rows('catalogue.csv'):
        key=r['id']
        line=text(r['file']).splitlines()[int(r['line'])-1]
        if line.split()[:2]!=['theorem',key]:
            raise ValueError(key)
        kind='Counterexample' if key.startswith('R') else 'Model theorem'
        info=f"{r['scope']} · {r['cases']} {r['kind']} cases\n{r['claim']}\n{r['example']}"
        node(key,kind,r['title'],info,'catalogue.csv','../'+r['file']+'#L'+r['line'])
        edge(key,document(r['file']),'formal statement','catalogue.csv')
        if key.startswith('R'):
            for ref in ids(r['claim']):
                if ref!=key:
                    edge(key,ref,'discusses','catalogue.csv')
    for line in text('limits/sources.md').splitlines():
        if m:=re.match(r'^- ([A-Z])\. (.*?)\[([^]]+)\]\(([^)]+)\)',line):
            status=notes[m[4]]['review'] if m[4] in notes else 'See the local source ledger. No new passage check.'
            node('input:'+m[1],'Model input',m[3],plain(line[5:])+'\nReview · '+status,'limits/sources.md',
                 m[4] if m[4].startswith('https:') else '../limits/sources.md')
    for line in text('limits/catalogue.md').splitlines():
        if m:=re.match(r'^## \[.*?\]\((.+)\)',line):
            path='limits/'+m[1]
        if line.startswith('Evidence and inputs from '):
            inputs=line[:-1].split()[4:]
        if m:=re.match(r'- `(L\d+)` (.*)',line):
            key=m[1]
            loc,=[i for i,s in enumerate(text(path).splitlines(),1) if s.startswith('theorem '+key+' ')]
            node(key,'Physical model',m[2],'Conditional statement. Check the physical assumptions and measurement plan.',
                 'limits/catalogue.md','../'+path+'#L'+str(loc))
            edge(key,document(path),'formal statement','limits/catalogue.md')
            for ref in inputs:
                edge(key,'input:'+ref,'group input','limits/catalogue.md')
    books=set()
    for r in rows('bibliography.csv'):
        books.add(r['key'])
        node('ref:'+r['key'],'Literature',r['title'],
             f"{r['authors']} · {r['year']} · {r['venue']}\nDiscovery record. Relevance and priority require review.",
             'bibliography.csv',r['url'])

    review={}
    for line in text('open-results.md').splitlines():
        if line.startswith('## '):
            section=line[3:]
        if m:=re.match(r'- (Q\d+) — (.+)',line):
            review[m[1]]=(section,plain(m[2]))
    for origin in ['questions.csv','families.csv','foundations.csv']:
        for r in rows(origin):
            key=r['id']
            if key.startswith('Q'):
                section,summary=review.pop(key)
                check=coverage.pop(key)
                edge(key,document(check['source']),'check scope','atlas/coverage.csv')
                boundary=check['mode']+' · '+check['excerpt']
                node(key,'Question',r['title'],r['project_status']+'\n'+summary+'\n'+boundary,origin,
                     '../open-results.md#'+re.sub(r'[^\w -]','',section.lower()).replace(' ','-'))
                for other in ids(r['scope']):
                    edge(other,key,'context for',origin)
            elif key.startswith('F'):
                node(key,'Family',r['title'],'\n'.join([r['kind'],r['terms'],r['limit']]),origin)
                for other in ids(r['ids']):
                    edge(other,key,'in family',origin)
            else:
                node(key,'Foundation',r['title'],r['kind'],origin)
            for ref in r['refs'].split():
                if ref in books:
                    other='ref:'+ref
                else:
                    path,=[p+ref for p in ('','checks/','../lean/Juggling/') if (root/(p+ref)).is_file()]
                    other=document(path)
                edge(key,other,'cites',origin)
    if coverage:
        raise ValueError(coverage)
    references(node,edge,document,links,notes,rows)
    if review:
        raise ValueError(review)
    followups(text,node,edge,document)
    from probes import observations
    observations(text,node,edge,document)
    by_path={(root/path).resolve():key for key,path in documents.items()}
    for key,path in documents.items():
        if not path.endswith('.md'):
            continue
        for href in re.findall(r'\]\(([^)#]+)',text(path)):
            if not href.startswith(('https:','http:')):
                other=by_path.get((root/path).parent.joinpath(href).resolve())
                if other and other!=key:
                    edge(key,other,'links to',path)
    for r in rows('atlas/relations.csv'):
        edge(r['src'],r['dst'],r['kind'],r['origin'])


def followups(text,node,edge,document):
    extra={'seven siteswap':'siteswap','Calibrate':'calibration','Among the':'poi',
           'Beyond the':'clearance','Compare the [controlled':'spin','For [L001':'measurement',
           'Remove the extra':'reconstruction','Independently label':'tracking',
           'Repeat the [external':'comparisons','Recover stable':'history'}
    for line in text('backlog.md').splitlines():
        if line.startswith('## '):
            section=line[3:]
        if not line.startswith('- '):
            continue
        m=re.match(r'- (Q\d+(?:, Q\d+)*)\. (.+)',line)
        qs=m[1].split(', ') if m else []
        if m:
            label='+'.join(sorted(qs))
        else:
            label,=[v for k,v in extra.items() if k in line]
        key='next:'+label
        body=plain(m[2] if m else line[2:])
        node(key,'Next test',section+' · '+label,body,'backlog.md')
        if not qs:
            edge(document('backlog.md'),key,'lists','backlog.md')
        for q in qs:
            edge(q,key,'next test','backlog.md')
        for path in re.findall(r'\]\(([^)#]+)',line):
            if not path.startswith(('http','../../')):
                edge(key,document(path),'consult','backlog.md')
