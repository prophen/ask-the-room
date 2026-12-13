# Where my coding agent got stuck on Convex, and why most of it wasn't Convex

> **Draft for Nikema's review. Not published.** Prepared December 12, 2026 for
> [issue #14](https://github.com/prophen/ask-the-room/issues/14). Before
> publishing, check the items in [Before publishing](#before-publishing) and the
> [evidence check](evidence-check.md). Counts below come from the production
> build log as read on December 12, 2026. They match the committed
> [snapshot](../build-log-snapshot.json) exported at 16:59:58 UTC that day.

I built a live talk Q&A app on Convex with a coding agent and logged every
meaningful snag in a reusable Convex component as it happened. Of 34 logged
findings, two pointed at Convex's agent instructions. Both were installed skills
that contradicted the version-matched docs. Most of the rest were the agent's own
implementation mistakes, test-harness assumptions or environment problems.

| | |
| --- | --- |
| **Role** | Product owner and reviewer. A coding agent did the implementation. I wrote the plan, chose the design, ran the phone and owner-browser checks, approved production actions and reviewed findings. |
| **Stack** | Convex 1.51.2, Convex Auth 2.1.0 (username and password), `@convex-dev/static-hosting` 0.2.2, React 19.3.1, Vite 8.4.2, `convex-test` 0.0.76, Vitest 5.1.2, Storybook 11.0.4 and Chromatic CLI 18.19.1. Convex agent skills came from [`convex/agent-skills`](https://github.com/convex/agent-skills) at commit `13849038`. |
| **Agents** | Implementation used the Codex harness in T3 Code with `gpt-6-astra` at medium reasoning effort. The repository records that model for the first slice and issue #10 ([experiment record](../experiment.md), [issue #10](../issue-10-evidence.md)), and I confirmed the same setup built #3–#9, #11 and #12. Claude Opus 5.5 produced the three design studies and did the design pass on the walkthrough video, and the narration uses my ElevenLabs voice clone. Claude Opus 5.5 drafted this write-up from the repository and the live log. |
| **Timeline** | December 10–12, 2026 (America/Los_Angeles). The first commit was on December 10 at 5:04 PM. Production release `c190ba95` went out on December 12, and the walkthrough PR merged at 10:41 AM that day. |
| **Scope** | A small Q&A app with a public build log. This is not a production load test, a security audit or a controlled experiment. See [What this is not](#what-this-is-not). |

[Live app](https://beaming-pika-848.convex.site) ·
[Public build log](https://beaming-pika-848.convex.site/build-log) ·
[Repository](https://github.com/prophen/ask-the-room) ·
[2:25 walkthrough](https://youtu.be/PrWpuk5rGHA) ·
[Transcript and captions](../video/issue-13/delivery.md)

![The audience view on the left and the signed-in speaker view on the right. After one upvote, the question "What happens when voting changes the order?" is at the top of both lists with 1 vote.](images/hero-audience-speaker-vote.png)

*Audience (left, incognito profile) and speaker (right, signed in). One upvote
moved a question to the top of both lists without a refresh. Frame at 0:48 from
the published walkthrough's final export, recorded on production in the
dedicated talk CQWMPF. The blue margin notes are video annotations.*

## Where I started

In September 2026 I built [Bill Buster](https://github.com/prophen/bill-buster)
for the Convex All Gas Hackathon. I built it fast and kept a running
[hackathon log](https://github.com/prophen/bill-buster/blob/main/hackathon.md)
of the friction. This time I wanted to go slowly on the current Convex, with
logging built in from the first hour. That meant a log a reviewer could filter
and challenge, not just notes in a markdown file.

The brief was deliberately small. The audience submits and upvotes questions for
a talk, the speaker marks them answered or hides them, and everyone sees the
changes live. The [plan](../demo-plan.md) said the app was not the point. The
log was.

## Following the workflow

1. **Brief the agent.** I gave it the plan with a one-line prompt, which is
   saved [verbatim](../baseline-prompt.md). Before writing code it ran
   `npx convex ai-files install`, which installs the managed `AGENTS.md` section
   and Convex skills. The agent also registered the Convex MCP server as `npx -y convex@latest mcp start`. The resolved version wasn't logged, but `convex` 1.51.2 was the newest release from December 9 onward, so it was almost certainly 1.51.2.
2. **It builds.** The work was split into GitHub issues #3–#12: schema, talk
   creation, audience, voting, speaker controls, scheduled closure, acceptance,
   reuse and release. Work landed through pull requests with CI checks.
3. **It hits a snag and logs it before fixing it.** `AGENTS.md` asks the agent to
   record errors, surprises and wrong first attempts with
   `entries:add` before correcting them. Entries start unreviewed.
4. **It writes a review packet.** A packet has four parts: what happened, the
   evidence, a *proposed* interpretation and what is still uncertain. The cause
   is a proposal.
5. **I classify it.** I read each packet and choose one of three responses:
   "This is clear and fair," "Explain this more," or "Leave it unresolved." Only
   the first marks an entry reviewed. Reviewing means I understand the account
   and consider it fair to publish under my name. It does not mean I
   independently audited Convex.
6. **We fix it or work around it.** The agent records the observed resolution
   with `entries:resolve` after validating the fix. Changing a resolution or a
   packet clears the earlier approval.

## Under the surface

### The app

Talks, questions and votes are ordinary Convex tables with validators. The
question list is a `usePaginatedQuery` over the index
`questions.by_talk_and_status_and_votes`, read in descending order. No polling
code exists anywhere. Every mutation checks authorization on the server. The
speaker must hold an active Auth 2.1 session and own that talk. Closing intake
stops new questions, but reading and voting stay open. That rule was a design
decision on December 10. The optional scheduled closure uses
`ctx.scheduler.runAfter` with a revision guard so a stale job cannot close a
reopened talk ([data model](../qa-data-model.md)).

![The audience view on the left now lists the answered question under Answered, while the speaker view on the right has moved on to the next top question.](images/answered-both-views.png)

*After the speaker marks a question answered, the audience sees it under
Answered (left). Frame at 0:57.5 from the same walkthrough export.*

### The log as a component

The build log lives in `convex/components/buildLog/` as a local Convex component
installed with `app.use(buildLog)`. The component owns its tables: entries,
review history and per-cause counters. The app reaches them only through
`components.buildLog.*`.

The boundary does the security work. Component functions can't be called from
the browser, so `entries:add` can be public inside the component. The CLI can
call it, but visitors cannot. The app exposes read-only `list`, `counts` and
`history` queries. Its only write is `buildLog:respond`, which checks the
signed-in user's `owner` flag before passing the decision through. New accounts
start with `owner=false`. Only an internal administrator mutation can change
that ([README](../../README.md#reviewing-a-finding)).

To check that the component is really reusable, issue #10 copied it into a
minimal second app on an isolated local backend. Host and component code
regenerated cleanly, and a live smoke test passed pagination, counters, every
review decision, stale revisions and history
([evidence](../issue-10-evidence.md), [setup](../build-log-reuse.md)). I did not
publish it as an npm package.

### Why `cause` exists, and why it's provisional

Each entry carries a `cause`: docs-gap, docs-unclear, docs-outdated,
agent-ignored-docs, product-bug, missing-feature, my-prompt, tooling-or-env or
other. The field answers the question the case study is about. Does this need a
clearer explanation or a product change, or was it something else? The agent
proposes a cause and I decide whether the account is fair. The public tally
shows both the proposed and the reviewed counts. The page labels unreviewed
causes as proposals.

## Decisions and tradeoffs

### 1. A component for the log, not a plain table

**Why:** I wanted to reuse the log in my next Convex project, packaged the way
Convex's own components are. The boundary also made "visitors can read but
not write" a property of the architecture rather than of a check I might
forget.

**The tradeoff:** Component boundaries are less familiar territory, for me and
for the agent. IDs become strings when they cross the boundary, and auth and
environment variables stay in the app. The skills the agent had installed
disagreed with the version-matched docs about pagination and IDs, as described
below. The plan's fallback was a plain table, but the component never stalled
badly enough to need it.

**Notes & evidence:** Reuse was verified in a second app on a local backend
(issue #10). One schema finding came straight from the boundary: a shared
validator carried a component-local `Id` type into the host. Typecheck caught
it. The fix kept IDs typed inside the component and used strings in its return
validator (entry `j974kvt6…gvv`, unreviewed).

### 2. A denormalized `voteCount`, with the burst test the plan asked for

**Why:** The ranking index needs the count on the question document. Updating it
in the same transaction as inserting or deleting the vote row keeps ranking
cheap and reactive. Counting vote rows on every read would mean reading every
vote just to sort the list.

**The tradeoff:** Many people voting on the same question all write to one
document, which can cause transaction conflicts and retries. A sharded counter
spreads those writes but cannot directly feed the ranking index. For a talk
Q&A, I kept the simple counter.

**Notes & evidence (verified on dev, December 10):** Twelve simultaneous HTTP
clients voted on one question with distinct browser IDs. All 12 succeeded in
655 ms. Twelve more simultaneous toggles from one shared ID also all
succeeded, in 749 ms. The final count was 12, matching 12 stored vote rows,
with no duplicate voter rows
([results](../issue-6-vote-results.json), [write-up](../issue-6-voting.md)).
A real Convex client with the actual optimistic updater showed the count go
3 → 4 → 3 when the server rejected a deliberately invalid vote. **Limits:**
This was a 12-request burst on a development deployment, not a load test. HTTP
responses don't expose internal retries, so I can't say how many happened.

### 3. Per-browser audience IDs instead of sign-in

**Why:** Asking an audience to create accounts kills participation. The plan
also found no anonymous sign-in method in Convex Auth's documented list, so each
browser profile stores a random ID in localStorage. *(I did not recheck whether
anonymous auth exists. See [Open questions](#open-questions).)*

**The tradeoff:** Tabs in one browser profile share an ID. Clearing storage or
forging an ID allows extra votes. This is demo identity, not a ballot, and the
UI and README say so. The walkthrough uses two browser profiles for this reason.

**Notes & evidence:** A code review found a first-open race in which two tabs
could initialize different IDs. It was logged, then fixed with Web Locks where
supported, and a submission now rereads the stored ID. A live check showed
matching IDs within one browser context and different IDs across contexts. A
question appeared in the second context 193 ms after submission, and 188 ms on
a repeat run. Browsers without Web Locks fall back to read-then-create with no
strict guarantee (entry `j977yb1e…fwj`, unreviewed).

### 4. Review packets with three responses, and history that can't be overwritten

**Why:** An agent that classifies its own failures needs a check that isn't the
agent. Plain-language packets let me judge fairness without needing to be a
Convex expert. "Explain this more" and "Leave it unresolved" give me a way to
say no without approving anything.

**The tradeoff:** It's slower, and most entries are still unreviewed. 9 of 34
real findings are reviewed today, so the tally is mostly proposals.

**Notes & evidence:** The first design stored only the current response. When I
changed one response from "Explain this more" to "clear and fair," my earlier
request and its note ("Is this fixed now for future builds?") disappeared. I
asked why, and the finding is logged as mine (entry `j971xmcp…61g`,
unreviewed). Review history is now
append-only. The lost request was recovered from a captured query and labeled
as recovered, not as an original event. Packet edits increment a revision, so
a stale browser tab cannot approve changed content.

### 5. A live log plus a committed export

**Why:** A Convex deployment can go away, but a repository lasts.
`npm run log:export` writes [`BUILD_LOG.md`](../../BUILD_LOG.md) and a JSON
[snapshot](../build-log-snapshot.json) that reconcile each entry's original
input (`docs/entries/`) with later corrections. For example, the Explicit table
IDs entry was originally `agent-ignored-docs` and is now `other`, with the
reason recorded.

**The tradeoff:** The export is a sequential snapshot, not an atomic backup.
Production is the authoritative source, and dev data was never re-imported over
it.

**Notes & evidence:** On December 12 the production log matched the committed
snapshot exactly: same 35 records, same counts, same 11 history events.

![The public build log. Its tally shows 35 entries: Other 28 (7 reviewed), Tools & environment 5 (1 reviewed), Unclear docs 1 (0 reviewed) and Outdated docs 1 (1 reviewed).](images/build-log-tally.png)

*The public build log, signed out, December 12, 2026. One box per entry; blue
boxes have been reviewed. The 35 include one synthetic permissions-test record.
Live screenshot of https://beaming-pika-848.convex.site/build-log.*

## What the evidence says

Read from the production log on December 12, 2026. "Verified" means checked
against the live log, the repository or the installed package on that date.
"From the log" means the claim rests on a recorded account that I haven't
re-verified independently.

| Claim | Status |
| --- | --- |
| 35 records: 34 real findings plus one synthetic authorization fixture, labeled "not a finding" | Verified |
| 9 of 34 real findings reviewed as clear and fair. The fixture carries one synthetic "unresolved" response | Verified |
| No queued "Explain this more" requests. 11 review-history events, one of them a recovered earlier request | Verified |
| Proposed causes among the 34 real findings: **other 27** (7 reviewed), **tooling-or-env 5** (1 reviewed), **docs-unclear 1** (0 reviewed), **docs-outdated 1** (1 reviewed) | Verified |
| Nothing logged as docs-gap, agent-ignored-docs, product-bug, missing-feature or my-prompt | Verified. One entry was *originally* agent-ignored-docs and was reclassified as other for lack of evidence |
| The agent hit 29 findings and I hit 5. By phase: UI 14, tests 9, deploy 6, setup 3, schema 1, functions 1 | Verified (proposed fields) |
| The docs answered it: yes 6, partly 13, did-not-look 15 | Verified (agent-reported field) |
| Time lost per snag | **Not recorded.** No entry has `timeLostMinutes` |
| Production acceptance: API authorization checks, owner browser lifecycle and phone Q&A passed | From the log. The API checks were agent-run. The owner browser and phone checks are [user-reported](../issue-11-acceptance.md) |

What the 27 "other" findings actually are, from their packets: UI-state and
accessibility mistakes (a vote button's accessible name, 2.34:1 contrast,
daylight-saving normalization, stale success messages), Storybook fixture
layout errors, test-driver assumptions (a CLI null output, a pagination
completion check, production error text) and release-process mistakes (an
older checkout mistaken for the current app, stale release docs, live share
assets missing from the release base). Each packet says this is not evidence
of a Convex defect. **"Other" is a catch-all here, and that is itself a
limitation of the cause list:** it has no category for "agent implementation
mistake with no docs involvement."

### Three findings worth reading in full

**Component pagination guidance (docs-outdated, reviewed).** The installed
`convex-create-component` skill says built-in `.paginate()` "does not work
across the component boundary" and tells agents to use `convex-helpers`
instead. The Convex 1.51.2 authoring guide says it does work with
`usePaginatedQuery`. We followed the guide. On the dev backend, the app's
wrapper returned two distinct pages and a client subscription received a live
update. The public log page reads that wrapper with `usePaginatedQuery`. The repeatable test is
[`convex/buildLog.test.ts:31`](../../convex/buildLog.test.ts).
*Re-verified December 12:* the contradiction is still on `convex/agent-skills`
main (`skills/convex-create-component/SKILL.md`, lines 209–211, commit
`13849038`). The public authoring page still matches the installed guide.
*Uncertain:* which release changed the behavior. The original live check is in
session notes, not a raw transcript.

![The Component pagination guidance entry with its evidence expanded, quoting the skill and the Convex 1.51.2 docs side by side, with the margin showing Nikema reviewed it as clear and fair.](images/pagination-packet.png)

**Component ID exception missing from expert skill (docs-unclear, unreviewed).**
The `convex-expert` skill says "v.id(tableName) for IDs, never v.string()".
The authoring guide says every `Id` type in a component's API becomes a plain
string. *Re-verified December 12:* the line is unchanged upstream
(`skills/convex-expert/SKILL.md:31`). *Uncertain:* this compares two sets of
instructions. It does not show that the rule caused the earlier typecheck
failure.

**Production smoke expected development error text (other, reviewed).**
Production correctly rejected an unauthorized write, but the test failed. It
was matching the detailed message from development, and production returns
"Server Error." The installed error-handling guide documents that redaction,
so the docs answered it. The fix was to assert the rejection, check that the
data was unchanged and confirm that the authorized counterpart succeeded. This
was the "mistake in a production test" in the walkthrough.

## If I owned these docs

Ranked by strength of evidence, not by how much each problem cost. No entry
records time lost.

1. **Fix the pagination rule in `convex-create-component`.** Replace the
   blanket "`.paginate()` does not work across the component boundary" with what
   the 1.51.2 guide says. Built-in pagination works with `usePaginatedQuery`,
   but only one paginated call is allowed per query across app and component
   `runQuery` calls. Use `stream` from `convex-helpers` when you need more than
   one. *Evidence:* a reviewed entry, a passing test and the docs text,
   re-verified upstream on December 12. *Confidence:* high that the two
   instructions conflict and that one paginated call works on 1.51.2. Unknown
   for older versions.
2. **Add the component-boundary exception to `convex-expert`.** For example:
   "Use `v.id(tableName)` for IDs within one app or component. IDs passed across
   a component boundary are strings (`v.string()`)." *Evidence:* an unreviewed
   docs-unclear entry and both texts, re-verified upstream. *Confidence:* high
   that the texts conflict. The impact on agent behavior is not established.
3. **Update the skill's `ctx.db.patch` example to name the table**
   (`references/advanced-patterns.md:94`, unchanged upstream). Convex's own
   lint rule `@convex-dev/explicit-table-ids` rejects the example's style.
   *Evidence:* the unreviewed entry `j971qwvs…7v7`. *Confidence:* low as a
   cause. We confirmed the example exists, but not that the agent read it
   before writing the flagged code. This is a consistency fix, not a proven
   source of the error.

Not recommended as docs changes, because their packets say the docs answered
the question or the cause is unknown: production error redaction (answered),
MCP needing a per-worktree deployment selection (answered), a TLS failure
during static upload (cause unknown), and the auth test environment's
`CONVEX_CLOUD_URL` and WASM loader problems. That last one is unresolved; we
never checked whether the testing docs cover it.

I reported items 1 and 2 upstream on December 12 as
[convex/agent-skills#41](https://github.com/convex/agent-skills/issues/41) and
[#42](https://github.com/convex/agent-skills/issues/42). Both were open with no
response at the time of writing. Item 3 is [drafted](upstream-report-draft.md)
but not filed, because its evidence is weak.

## What this is not

- **Not a controlled AI-files-only baseline.** Before implementing, the agent
  read my full plan and fetched the official AI overview and component
  authoring pages ([experiment record](../experiment.md)). It also read
  installed docs throughout. Nothing here measures how an agent does with the
  AI files and MCP server alone.
- **Not a load test.** The only concurrency evidence is the 12-request dev burst.
- **Not a security audit.** Authorization has scoped tests and live
  allowed/denied checks. Browser IDs can be forged by design.
- **Not complete.** The log is only as complete as the agent's discipline and my
  attention. Trivial typos weren't logged, by rule.
- **Not production accessibility testing.** iPhone Safari/Comet and VoiceOver
  checks were user-reported on dev in [issue #9](../issue-9-acceptance.md).
  There was no production VoiceOver run.

## What I learned

- When the agent had two instructions that disagreed, the version-matched docs
  in `node_modules/convex/docs` were right and the installed skill was stale.
  The managed `AGENTS.md` tells agents to prefer those docs, and in this
  project that rule paid off.
- Most snags were ordinary engineering mistakes, not Convex problems. An honest
  log of an agent build mostly records the agent.
- Asking "is this account fair?" works better than "is this classification
  correct?" It let me catch an overclaimed cause (agent-ignored-docs) without
  having to audit Convex myself.
- Store review history from day one. The one time I changed my mind, the
  original design threw away the record of it.
- The cause list needs a category for "agent implementation mistake, no docs
  involved." Without one, "other" hides the most common case.

## Open questions

- Has the installed skill been wrong since a specific Convex release, and does
  `npx convex ai-files update` fix it? Upstream is unchanged as of December 12.
- Would an agent with *only* the AI files and MCP server, and none of my plan,
  hit the pagination or ID conflicts? This build can't answer that.
- How many internal transaction retries did the vote burst cause, and at what
  concurrency would `voteCount` contention become visible to users?
- Does Convex Auth 2.x offer anonymous sign-in? The plan assumed it doesn't, and
  nobody rechecked.
- Was the plan's prediction that the agent would write v1-style Convex Auth
  code borne out? No entry records it. Either it didn't happen or it wasn't
  logged, and the log can't tell which.
- Can the auth test environment (`CONVEX_CLOUD_URL` plus the password-hash
  WASM loader) be configured under `convex-test`? It's still unresolved.

## Before publishing

What was confirmed or left open before publishing. Nothing below has been guessed.

- **Agent attribution per issue**: confirmed by Nikema on December 12, 2026.
  The same Codex harness with `gpt-6-astra` at medium effort built #3–#9, #11
  and #12.
- **The Convex MCP server's version**: stated as 1.51.2, inferred from npm
  release dates (1.51.2 published December 9, nothing newer through December
  12) at Nikema's direction. The resolved version itself wasn't logged.
- **The video's design pass**: Claude Opus 5.5, confirmed by Nikema on
  December 12, 2026.
- **The Chromatic case study** this structure is modeled on is published at
  https://work.nikema.dev/case-studies/chromatic-visual-review. Link it if you
  want to reference it. A site version of this draft is in
  [prophen/case-studies#2](https://github.com/prophen/case-studies/pull/2).
- **Title and "What I learned"**: confirmed by Nikema on December 12, 2026.
- **Images**: the four images were approved by Nikema on December 12, 2026.
- **Review state.** 25 real findings are unreviewed, including the ID exception
  (docs-unclear) and explicit table IDs (other), which this draft cites. Their
  wording here follows their packets. On December 12, 2026 Nikema chose not
  to review more findings for now, so the draft keeps them labeled unreviewed.
  If any are reviewed later, update the counts and the reviewed/unreviewed
  labels.
