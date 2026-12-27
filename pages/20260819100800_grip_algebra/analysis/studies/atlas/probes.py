"""Compute observation contrasts from the frozen counts, separate from attention."""
from collections import Counter
from fractions import Fraction


def observations(text,node,edge,document):
    def finding(key,title,detail,source,q):
        node(key,'Observation',title,detail,source)
        edge(q,key,'inspect contrast',source)
        edge(key,document(source),'computed from',source)

    eligible=0
    switches=[]
    for line in text('drop_zero.txt').splitlines():
        n,length,words,traces,ambiguous,_,affected,wrong,sized,_=map(int,line.split())
        if not words:
            continue
        eligible+=1
        if (2*affected>words)!=(2*ambiguous>traces):
            switches.append(f'{n} props · {length} events — {ambiguous}/{traces} traces, '
                            f'{affected}/{words} words, {sized}/{words} with size, '
                            f'{wrong}/{words} minimum errors from signs.')
    finding('obs:weight','When does the majority change?',
            f'{len(switches)} of {eligible} nonempty rows switch sides of 50% ambiguity '
            'when each word replaces each sign trace as the unit of sampling. '
            'These are alternative weights on the same histories.\n'+'\n'.join(switches),
            'drop_zero.txt','Q83')

    denominators=Counter()
    for line in text('rest_fraction.txt').splitlines():
        for v in line.split()[4:]:
            if v!='-1':
                denominators[Fraction(v).denominator]+=1
    total=denominators.total()
    finding('obs:clock','What tick rounding conceals',
            f'{total-denominators[1]} of {total} feasible rows improve on a continuous clock. '
            'Only feasible settings enter this denominator.\n'+
            '\n'.join(f'Denominator {d} · {n} of {total}' for d,n in sorted(denominators.items())),
            'rest_fraction.txt','Q98')
    edge('obs:clock',document('rest_cost.txt'),'integer baseline','rest-cost.md')
    for key,source in [('weight','Q83'),('clock','Q98')]:
        edge('obs:'+key,'next:'+source,'investigate','backlog.md')
