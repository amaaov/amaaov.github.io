PRAGMA user_version=1;
PRAGMA foreign_keys=ON;
CREATE TABLE node(
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL,
  body TEXT NOT NULL, origin TEXT NOT NULL, link TEXT NOT NULL
) WITHOUT ROWID;
CREATE TABLE edge(
  src TEXT REFERENCES node(id), dst TEXT REFERENCES node(id),
  kind TEXT NOT NULL, origin TEXT NOT NULL, hits INTEGER NOT NULL CHECK(hits>0),
  PRIMARY KEY(src,dst,kind,origin), CHECK(src<>dst)
) WITHOUT ROWID;
CREATE INDEX inbound ON edge(dst,kind);
CREATE INDEX by_kind ON node(kind,id);
CREATE VIEW attention AS
SELECT n.id,
  coalesce(sum(e.hits) FILTER(WHERE e.kind='mentioned in'),0) AS mentions,
  count(DISTINCT e.dst) FILTER(WHERE e.kind='mentioned in') AS documents,
  count(DISTINCT e.dst) FILTER(WHERE e.kind='context for' AND d.kind='Question') AS uses
FROM node n LEFT JOIN edge e ON n.id=e.src LEFT JOIN node d ON d.id=e.dst
WHERE n.kind='Question' GROUP BY n.id;
