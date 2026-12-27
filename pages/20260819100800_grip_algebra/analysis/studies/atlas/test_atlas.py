import json
import sqlite3
import tempfile
import unittest
from pathlib import Path
import build


class Atlas(unittest.TestCase):
    def test_ranges(self):
        self.assertEqual(list(build.ids('Q07–Q09 · H006')), ['Q07','Q08','Q09','H006'])
        for bad in ['Q09–Q07','Q01–H002']:
            with self.assertRaises(ValueError):
                list(build.ids(bad))

    def test_signal_filters(self):
        counts = build.signals({'Q01','Q02','Q03'}, [
            ('Q01','a','mentioned in','a',5), ('Q01','b','mentioned in','b',1),
            ('Q02','a','mentioned in','a',1), ('Q01','Q03','context for','questions.csv',1),
            ('Q02','citation','cites','questions.csv',1)])
        self.assertEqual(counts['Q01'], (6,2,1))
        self.assertEqual(counts['Q02'], (1,1,0))
        self.assertEqual(counts['Q03'], (0,0,0))

    def test_roundtrip(self):
        data = build.collect()
        with tempfile.TemporaryDirectory() as tmp:
            db = Path(tmp)/'atlas.sqlite'
            build.write(data, db.parent)
            with sqlite3.connect(db) as con:
                self.assertEqual(con.execute('pragma user_version').fetchone(),(1,))
                self.assertEqual(con.execute('pragma foreign_key_check').fetchall(),[])
                self.assertEqual(con.execute('pragma integrity_check').fetchone(),('ok',))
                self.assertEqual(con.execute("select count(*) from node where kind='Question'").fetchone(),(99,))
                edges = con.execute('select * from edge order by src,dst,kind,origin').fetchall()
                self.assertIn(('Q80','Q91','context for','questions.csv',1),edges)
                self.assertIn(('L110','Q36','context for','questions.csv',1),edges)
                self.assertNotIn(('L111','Q36','context for','questions.csv',1),edges)
                self.assertEqual(con.execute("select count(distinct src) from edge where kind='next test'").fetchone(), (99,))
                self.assertEqual(con.execute("select count(*) from node where kind='Counterexample'").fetchone(), (25,))
                self.assertEqual(con.execute("select count(*) from node where kind='Physical model'").fetchone(), (120,))
                self.assertIn(('Q01','H001','same recurrence','overlap.md',1),edges)
                self.assertEqual(con.execute("select count(*) from node where kind='Literature'").fetchone(),(91,))
                payload = json.loads((db.parent/'records.js').read_text().split(' = ',1)[1])
                self.assertEqual([tuple(e) for e in payload['edges']],edges)
                self.assertEqual(payload['nodes'],json.loads(json.dumps(data['nodes'])))
            self.assertEqual((db.parent/'records.js').read_bytes(),(build.HERE/'records.js').read_bytes())
            with sqlite3.connect(f"file:{build.HERE}/atlas.sqlite?mode=ro",uri=True) as saved:
                self.assertEqual(saved.execute('pragma user_version').fetchone(),(1,))
                self.assertEqual(saved.execute('pragma integrity_check').fetchone(),('ok',))
                self.assertEqual(saved.execute('pragma foreign_key_check').fetchall(),[])
                saved.execute("attach database ? as fresh",(str(db),))
                for table in ('node','edge','attention','sqlite_schema'):
                    columns='type,name,tbl_name,sql' if table=='sqlite_schema' else '*'
                    for a,b in [('main','fresh'),('fresh','main')]:
                        sql=f'select {columns} from {a}.{table} except select {columns} from {b}.{table}'
                        self.assertIsNone(saved.execute(sql).fetchone(),table)

    def test_graph(self):
        data=build.collect()
        seen={'Q80'}
        links={k:set() for k in data['nodes']}
        for a,b,_,_,_ in data['edges']:
            links[a].add(b)
            links[b].add(a)
        todo=list(seen)
        while todo:
            fresh=links[todo.pop()]-seen
            todo.extend(fresh)
            seen.update(fresh)
        self.assertEqual(seen,set(links))
        self.assertEqual(len([e for e in data['edges'] if e[2]=='check scope']),99)
        self.assertEqual(data['signals']['Q61'],(3,1,0))
        self.assertIn('4 of 43',data['nodes']['obs:weight'][2])
        self.assertIn('44 of 386',data['nodes']['obs:clock'][2])


if __name__ == '__main__':
    unittest.main()
