# Holding Topology research atlas

[Explore the graph](index.html) · [Download SQLite](atlas.sqlite) · [Research questions](../questions.csv) · [Next tests](../backlog.md)

Open `index.html` directly in a browser. The graph and search work offline with the sibling scripts and stylesheet. The SQLite copy is for querying. No server, sign-in or remote libraries are needed. External links require a network connection. A local Markdown or Lean file may open as text or download, depending on the browser.

## Read a path

Start at [Q80](index.html#Q80). Empty hands can still leave a return due. Follow the arrow to Q91 to ask whether reaching the empty active set resets the recovery clock. Select **Find a path** and search for Q98 to connect that question to the time needed for a joint opening. Every step displays its recorded direction. Navigation searches both directions by hop count. A short route may cross a shared document or an analogy.

Select a node or use a saved fragment such as [Q01](index.html#Q01), [H001](index.html#H001), [R001](index.html#R001) or [L005](index.html#L005). Back and Forward revisit records. Select a relation to narrow the diagram. Page arrows move through five incoming and five outgoing edges at a time. Full labels and provenance appear below the diagram. The list, keyboard controls and source links provide the same navigation without reading the curves.

**Signal map** displays all 99 question IDs. Select **Repeated** or **Faint** in the search column to inspect the corresponding records. Search also covers status, evidence limits, references, filenames and the text of proposed tests.

## What counts as a signal?

Count explicit question IDs, expanding inclusive ranges in the study Markdown and physical limits notes. Omit the two study indexes, the verification summary, numbered results, backlog, generated limits catalogue, code fences and link destinations. One study here means one Markdown file. Mentions include headings. A paper, an implementation and a study file are different units. Multiple files can share the same inputs.

- M counts mentions. D counts distinct files. U counts distinct question records that use the ID in the scope column. The SQLite `attention` view and a separate Python calculation must agree. Neither citations nor proposed links increase U.
- **Repeated** ranks by M − D. The initial screen flags any repetition. The stricter screen requires M − D > D, so the majority of mentions repeat a reference in the same file.
- **Faint** requires D = 1 and U = 0. The stricter screen also requires M = 1. Zero mentions would indicate a missing link to investigate. The screen does not turn an absence into a positive observation.
- These are adjustable review criteria. They do not measure truth, importance or empirical independence. A recent question has had fewer chances to receive a reference. A long exposition can give an ID many mentions. No event times are inferred from register order.

The 99 questions have 244 mentions across 175 question–file pairs and 145 question-to-question scope links. The initial screens flag 47 repeated and 17 faint questions. Q41, Q60 and Q61 appear in both. The stricter screens retain four repeated and fourteen faint questions with no overlap. Q42, Q47, Q50 and Q61 pass the stricter repetition test. Q80 occurs once by ID but eight question scopes use it. Treating every singleton as neglected would misclassify that case.

## Two checks on the observations

The **Sampling effect** and **Clock effect** buttons open [computed contrasts](probes.py) independent of mention counts.

- In [Q83](index.html#obs%3Aweight), choose complete event histories uniformly or choose distinct sign traces uniformly. Four of 43 nonempty rows in the [drop census](../drop_zero.txt) cross 50% ambiguity. The four settings are (5,11), (6,10), (6,11) and (6,12) in props and events. At (6,12), ambiguity affects 23,726 of 33,081 histories and 1,093 of 3,926 traces. Recording active size reduces the history count to 11,601. The minimum errors under an optimal sign-only guess are 6,610. Ambiguity and prediction error answer different questions. Six rows with no complete history have no rate.
- In [Q98](index.html#obs%3Aclock), [integer timing](../rest_cost.txt) hides a strict improvement in 44 of 386 feasible cases on the [continuous clock](../rest_fraction.txt). The other 640 cases are impossible in both models. The denominator check in [the grid search](../checks/rest-grids.test.mjs) tests the computed optima independently of the order solver. These designed cases do not estimate the frequency of human errors.

## Verification scope

This snapshot covers the research registers under [analysis](../../README.md), from the first exact and numerical batteries through the [ball-only phase study](../phase.md). [Coverage](coverage.csv) assigns one primary check and its limit to every question. The modes summarize the type of check chosen here. They leave the author's original status intact. The assignments are 31 Lean, 40 finite, 13 reductions, five conditional models, five literature leads and five measurement questions. A compiled lemma can support one step of an argument whose remaining steps are written.

- [Formal derivations](../../FORMAL_DERIVATIONS.md) and [input scenarios](../../scenarios.csv) lead to 23 regenerated result tables. Multiple implementations can verify arithmetic while sharing a model assumption.
- [H and R](../catalogue.csv) include 100 model statements and 25 counterexamples. Read a rejected title with its witness. [L](../limits/catalogue.md) gives 120 conditional results. Each formal entry points to its declaration. A group input motivates a file of ten results and need not be a premise of each theorem.
- The [source review](sources.csv) covers scoped passages or revision checks for 69 of 81 distinct HTTPS destinations in the two study Markdown directories. The count strips fragments. The PDF and abstract of the same work can have separate URLs. [Edition links](editions.csv) connect selected copies to the same bibliography entry. They do not assert identical wording or versions.
- Eleven study links remain leads. Five concern the abstraction, solver and state exploration references in the preparation studies and the two trajectory papers in the rethrow study. The other six concern the two 1993 discussions, the lineal-path statistic, the temporal-patterning abstract, the OEIS comparison and the origin of the minimum-six candidate. The remaining physical source is input F. The PubMed record could not be inspected directly in this pass. Its existing ledger entry stays attributed. The working example for minimum six has a separate local exclusion test. The negative lag-one contrast was checked against [the abstract](https://pubmed.ncbi.nlm.nih.gov/10664101/), without rechecking the figure.
- The [91 bibliography records](../bibliography.csv) are discovery metadata. Their keys and reference edges are checked. The passage review above covers only specified claims. It does not certify every publication, prose inference, field priority or transfer to performers. The review does not cover every page elsewhere on the site.

## Continuations to try

Dashed edges originate here. Each proposes a comparison. They are excluded from the signal counts.

1. From Q61 to Q98, vary each hand's minimum free time separately, then perturb phase. Keep ordered holds fixed. Compare the best schedule chosen once with one retimed after the perturbation.
2. From Q80 to L005, cut the same recording before a later pickup or a permanent exit. Ask which additional annotation decides whether the booking was still active at the cut.
3. From Q85 to L006, compare expected touch, first collision and the first accepted return for one prop. Record a deliberate exit separately.
4. From Q91 to Q97, match pauses on duration, phase and active inventory. Change readiness at the first opportunity. Test whether the predicted movement fits when endpoint velocities are measured.
5. From Q98 to Q49, calculate the phase error tolerated by one fixed schedule. Check endpoint conventions before comparing the independent-shift bound.

## Database contract

[Schema version 1](schema.sql) stores `node(id,kind,title,body,origin,link)` and `edge(src,dst,kind,origin,hits)`. Reverse traversal has a destination index. The signal view uses only the two stated relations. Questions, models, families and foundations keep their published IDs. Bibliographic keys use `ref:`, file records use project-relative paths and named follow-ups use the sorted set of question IDs. Changing that set creates a different task. Ungrouped tasks use named keys. Web IDs use the first twelve hex digits of the URL digest. A changed URL creates a new record. Duplicate keys and unresolved endpoints fail the build.

`context for` follows an explicit scope reference from the earlier item to its consumer. `cites` follows the refs column. `mentioned in` records file-level frequency. `links to` follows a Markdown link. `next test` represents a backlog assignment and `check scope` names the check selected in the review. The [curated links](relations.csv) name their source, including [shared proofs](../overlap.md). No generic link establishes entailment.

~~~sql
SELECT * FROM attention
WHERE mentions > 2 * documents OR (documents = 1 AND uses = 0)
ORDER BY mentions - documents DESC, id;

WITH RECURSIVE reach(id) AS (
  VALUES ('Q80')
  UNION
  SELECT dst FROM edge JOIN reach ON src = reach.id
  WHERE kind = 'context for'
)
SELECT id, title FROM reach JOIN node USING (id) ORDER BY id;
~~~

## Maintenance

The durable inputs are the research files, the question register, the backlog and the reviewed CSV files here. Treat `atlas.sqlite` and `records.js` as generated, read-only snapshots. Keep revisions together in version control. The builder validates both outputs in a temporary directory before replacing each file. Rebuild both after an interrupted write. The test compares SQLite contents and schema across library versions.

~~~sh
python3.12 -B build.py
bash gate.sh
node browser.cjs
~~~

The browser test uses the repository's existing Playwright installation in `demo`. Set `PLAYWRIGHT_CHROMIUM_EXECUTABLE` for a local Chromium executable if needed. The [corpus replay](replay.sh) also needs the earlier [analysis tools](../../README.md), Lean 4.19 on PATH, built Mathlib 4.19 and the [pinned probes](../../lean/validation/external/README.md). Provide absolute directories as arguments. The runner compares outputs in temporary storage and skips the external fixtures if the second argument is omitted. The Gist replay is separate and needs authorized access to the three source revisions described in [Dwell](../dwell.md#reproduction).

~~~sh
bash replay.sh "$M" "$work"
~~~

The [local CI gate](gate.sh) checks database freshness, path traversal, signal filters and the [delivery budget](delivery.json). It does not run the full scientific replay. When adding a question, update its record, result, test and coverage entry. Recheck the membership of both signal sets and explain any change before updating their expected values.
