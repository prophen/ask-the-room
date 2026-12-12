# Design studies

Chosen on December 10, 2026: **Margin, with Signal's whole-surface closed state** (`concepts/4-chosen.html`). Applied to the home page, build log, audience and speaker/projector views in `src/`. The HTML studies preserve the original design exploration; production acceptance is recorded in `docs/issue-11-acceptance.md`.

Rules to keep:

- The record sits on the page; what people decided about it sits in the margin. On a phone, the log's margin becomes a tinted strip under each entry.
- Blue (`--pen`) only marks something a person did: a vote, an answer, a review.
- Source Serif 4 is for what was asked or logged, and for headings. Public Sans is for controls and everything else.
- When questions close, the margin turns to ink on every screen, and the words "Questions closed" or "Questions are closed" appear too.
- Closing questions stops new questions only. Upvotes stay open (decided December 10, 2026).
- A log entry shows what happened and what's uncertain. Evidence, interpretation and the technical record open on demand, except for the signed-in owner, who sees the evidence for unreviewed entries straight away.
- An unreviewed cause keeps the blank line and is labeled as a proposed cause, not a settled conclusion. A review packet explains observations, evidence, interpretation, and uncertainty. Review means the account is clear and fair to publish; it does not imply an independent technical audit.

## Studies

Open a file in `concepts/` directly; each is standalone and interactive.

- `concepts/1-signal.html`: surface colour shows whether questions are open.
- `concepts/2-volume.html`: votes set the size and weight of a question.
- `concepts/3-margin.html`: people's decisions sit in a margin beside the record.

All talk content, votes and build-log counts are design sample data. Two log entries are adapted from `BUILD_LOG.md`; the reviewed "Vote counter" entry is invented to show that state. Do not cite any of it as evidence.

Edit `src/`, then run `node design/build.mjs`. Fonts in `fonts/` are Latin subsets from Google Fonts (Archivo, Commissioner, Source Serif 4, Public Sans), all under the SIL Open Font License.
