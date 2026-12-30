"""Cross-check the game and article against independent schedules. Run python3 -B verify.py."""
from contextlib import redirect_stdout
import csv
from fractions import Fraction
from math import isclose
from io import StringIO
from itertools import permutations
import json
from pathlib import Path
import re
import subprocess
import sys
import tempfile

import catalogue
import interventions
import observation_order
import packet_phases
import trade_overlap
import compare
import holding_topology
import phrases
import route_checks
import transition_check as cuts

study = Path(__file__).resolve().parents[1]
root = study.parents[3]
game = root / 'demo/grip_game'
experiment = 'pages/20261221163750_the_mathematics_of_juggling/experiments/switching_clocks'


def rows(path):
    with path.open(encoding='utf-8-sig') as file:
        return list(csv.DictReader(file))


def node(script):
    return json.loads(subprocess.check_output(['node', '--input-type=module', '-e', script], cwd=root))


def compare_game():
    schedules = node('import {schedules} from "./demo/grip_game/data.mjs"; console.log(JSON.stringify(schedules))')
    events = rows(study.parent / 'siteswap_protocols.csv')
    fields = ['event_beat', 'from_hand', 'socket_index', 'action_kind', 'object_id', 'throw_height', 'to_hand']
    expected = json.loads((game / 'tests/expected.json').read_text())
    assert len(expected) == len(schedules) == 7
    for score in schedules:
        actions = [row for row in events if row['notation'] == score['word']]
        assert score['cycle'] == int(actions[0]['protocol_cycle_beats'])
        assert score['period'] == int(actions[0]['notation_period_beats'])
        assert score['rows'] == [[r[k] if k=='action_kind' else int(r[k]) if r[k] else None
                                  for k in fields] for r in actions]
    stats = node('import {compile} from "./demo/grip_game/engine.mjs";' +
                 'console.log(JSON.stringify(Array.from({length:7},(_,i)=>compile(i).stats)))')
    by_word = {score['word']:result for score,result in zip(schedules,stats)}
    for engine in ['ruby','julia']:
        results = rows(study.parent / 'results' / f'siteswap_hypotheses_{engine}.csv')
        assert len(results) == len(expected)
        for row in results:
            profile = list(map(Fraction, row['occupancy_shares_exact'].split(';')))
            shares = [Fraction(row['p_'+k+'_exact']) for k in ('alpha','polymorphy','kappa')]
            assert shares == [profile[0],sum(profile[1:-1]),profile[-1]]
            result = by_word[row['notation']]
            assert len(result['spans']) == int(row['alpha_bout_count'])
            for values, expected_values in [(result['occ'],profile),(result['shares'],shares)]:
                assert len(values)==len(expected_values)
                assert all(isclose(v,w,rel_tol=0,abs_tol=1e-12) for v,w in zip(values,expected_values))
            assert all(row[k] == value for k,value in expected[row['notation']].items())
    return len(events)


def cross_check():
    data = node(f'import {{compare}} from "./{experiment}/switching.mjs";' +
                'console.log(JSON.stringify(Array.from({length:7},(_,d)=>compare(d).cells)))')
    keys = ('sign','occupancy','heldSet','grip','renamed','events','velocity')
    def sign(grip):
        return ('-' in grip, any(x!='-' for x in grip))
    summary = []
    for dwell, cells in enumerate(data):
        hands, objects = [[cuts.read_state(score,t,dwell) for t in range(60)] for score in [cuts.H,cuts.O]]
        assert len(cells)==3600
        for index, cell in enumerate(cells):
            i,j = divmod(index,60)
            assert (i,j)==(cell['h'],cell['o'])
            a,b = hands[i], objects[j]
            g,h = cuts.grip(a), cuts.grip(b)
            names = [''.join(cuts.PROPS[k] for k in perm) for perm in permutations(range(3))
                     if tuple(cuts.pending(b)[k] for k in perm)==cuts.pending(a)]
            assert names == ([cell['assignment']] if cell['assignment'] else [])
            assert [cell[k] for k in keys] == [sign(g)==sign(h),g.count('-')==h.count('-'),
                                              [x!='-' for x in g]==[x!='-' for x in h],g==h,bool(names),
                                              cuts.pending(a)==cuts.pending(b),a==b]
        summary.append(dict(dwell=dwell, empty=[sum(cuts.grip(x)==('-','-','-') for x in score)
                                                 for score in (hands, objects)], **{k:sum(c[k] for c in cells) for k in keys}))
    return summary


def verify():
    if not __debug__:
        raise SystemExit('Run with assertions enabled')
    questions = rows(study/'questions.csv')
    ids = [row['id'] for row in questions]
    assert ids == [f'Q{i:02d}' for i in range(1, len(ids)+1)]
    assert all(None not in row and all(row.values()) for row in questions)
    assert sorted(re.findall(r'\bQ\d+\b', (study/'backlog.md').read_text())) == sorted(ids)
    assert re.findall(r"^- (Q[0-9]+) ", (study/"open-results.md").read_text(), re.M) == ids
    with redirect_stdout(StringIO()):
        values = catalogue.run()
        cuts.check()
    index = rows(study/'catalogue.csv')
    assert len(index) == len(values) and set(values) == {row['id'] for row in index}
    sources = {path: (study/path).read_text().splitlines() for path in {row['file'] for row in index}}
    for row in index:
        source = sources[row['file']]
        line = int(row['line'])-1
        assert source[line].split()[:2] == ['theorem', row['id']], row['id']
        assert '-- {id} | {title} | {claim}'.format(**row) in source[:line], row['id']
        case = values[row['id']]
        assert case['cases']==int(row['cases']) and row['kind']==case['kind']
    observation_order.short_walks()
    orders = [observation_order.check(n,c) for n in range(2,13) for c in range(1,n+1)]
    for name,computed in [('observation_order',orders),('trade_overlap',trade_overlap.compare())]:
        with (study/(name+'.csv')).open() as source:
            assert list(csv.reader(source))[1:]==[list(map(str,row)) for row in computed]
    assert list(packet_phases.census()) == [
        (0,4,1,1,1,1,0),
        (1,108,8,13,13,13,0),
        (2,547,16,53,53,57,4),
        (3,619,16,61,61,65,4),
        (4,625,16,62,62,66,4),
    ]
    packets = subprocess.check_output(['node', study/'checks/scheduled_shares.mjs'], cwd=root)
    assert packets==(study/'scheduled_shares.csv').read_bytes()
    subprocess.run(['node', '--test', *sorted((study/'checks').glob('*.test.mjs'))],
                   check=True, stdout=sys.stderr)
    subprocess.run([sys.executable, '-B', '-m', 'unittest', 'discover', '-s', 'checks'],
                   cwd=study, check=True, stdout=sys.stderr)
    interventions.check()
    for filename, command in [('openings', [sys.executable, '-B', 'openings.py']),
                              ('continuations', [sys.executable, '-B', 'continuations.py']),
                              ('phase_offsets', [sys.executable, '-B', 'phase_offsets.py']),
                              ('polytempo', [sys.executable, '-B', 'polytempo.py']),
                              ('return_order', [sys.executable, '-B', 'return_order.py']),
                              ('return_spread', [sys.executable, '-B', 'return_spread.py']),
                              ('grip_modes', [sys.executable, '-B', 'grip_modes.py']),
                              ('flight_census', [sys.executable, '-B', 'flight_census.py']),
                              ('loss_census', [sys.executable, '-B', 'loss_census.py']),
                              ('empty_hands', [sys.executable, '-B', 'empty_hands.py']),
                              ('retention_probes', ['node', 'retention_probes.mjs']),
                              ('unmarked', ['node', 'unmarked.mjs']),
                              ('renamed', ['node', 'renamed.mjs']),
                              ('harmonization', ['node', 'harmonization-survey.mjs']),
                              *[(name, ['node', name+'.mjs']) for name in
                                ('holder-return', 'observer', 'assemblies', 'ornament', 'gravilator', 'poi_windows')]]:
        result = subprocess.check_output(command, cwd=study/'checks')
        assert result == (study/(filename+'.json')).read_bytes(), filename
    rhythm = compare.audit()
    audio = rows(study/'onsets.csv')
    for name,pair in zip('XY',rhythm['pair']):
        assert [int(r['sample_0_based']) for r in audio if r['shot']=='4' and r['event']==name] == [
            12000*i for i in pair['active']]
    with tempfile.TemporaryDirectory() as work:
        for name in ['clocks','rhythm-walk']:
            subprocess.run([sys.executable, '-B', study/'checks'/(name+'.py')], cwd=work,
                           stdout=subprocess.DEVNULL, check=True)
    return dict(cases={g:sum(v['cases'] for k,v in values.items() if k.startswith(g)) for g in 'HR'},
                protocol_rows=compare_game(), cuts=cross_check(), routes=route_checks.audit(),
                five_hits=rhythm['five_hits'], phrases=phrases.audit(),
                topology=[holding_topology.compute(n,s) for n in range(2,10) for s in range((n-2)//2+1)])


if __name__=='__main__':
    print(json.dumps(verify(), indent=2))
