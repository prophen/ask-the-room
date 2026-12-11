<!-- BEGIN:convex-agent-rules -->

## This is NOT the Convex you know

<!-- prettier-ignore -->
This version of Convex may differ from your training data: APIs, conventions and
recommended components may all have changed. Before writing any Convex code,
read `node_modules/convex/docs/what-to-use-when.md` first, then the relevant
guide in `node_modules/convex/docs/`. They match the installed version.

`node_modules/convex/docs/index.md` lists every page.

`npx convex dev` adds this block back if it's removed, so commit it with your
work.

<!-- To turn this off, run npx convex ai-files disable. -->
<!-- END:convex-agent-rules -->

## Ask the Room experiment

Read docs/demo-plan.md and docs/experiment.md for scope and evidence standards.
Log meaningful errors, surprises, and wrong first attempts before fixing them.
While the backend is unavailable, save a JSON entry in docs/entries/. Once ready:
`npx convex run --component buildLog entries:add '<entry JSON>'`.
Do not log secrets, trivial typos, or invented failures. Only cite docs actually read.
Entries start unreviewed; never mark them reviewed without Nikema's explicit review.
Use `entries:resolve` to record an observed resolution after validation.
Keep BUILD_LOG.md as the portable evidence snapshot. Record uncertainties and test
limits. Prefer installed version-matched docs when a skill contradicts them, and
log the discrepancy. Keep this section outside the Convex-managed block.

## Review packets

Every meaningful finding should include a `reviewPacket`: plain-language
`whatHappened`, an `evidence` array with concrete sources and observed checks,
`interpretation` explaining the proposed cause, and `uncertainty` stating what
has not been established. Separate observations from guesses; do not infer that
an agent ignored instructions merely because its code failed a check.
Use the component's `entries:updateReviewPacket` to add or revise packets and
correct a cause; it resets review and keeps the counters consistent. Never edit
entry causes directly in the database.
Review means Nikema understands the account and considers it fair to publish,
not that she independently audited Convex. Present the responses “This is clear
and fair,” “Explain this more,” and “Leave it unresolved.” The owner can use the controls beside each packet or explicitly respond in
chat, naming the finding. Only explicit agreement authorizes marking reviewed;
requests for explanations or packet edits do not. Public readers cannot write. The owner can save review decisions through the server-authorized app mutation.

The latest review response is saved on entries as reviewResponse. Append-only reviewHistory records retain earlier decisions and notes with their packet revision; packet changes invalidate current approval without deleting history. At the start of build-log
work, check for explain-more responses and their notes. They are queued requests,
not automatic agent invocations. Only clear-and-fair sets reviewed=true. Packet
or resolution changes clear the previous response and increment revision so stale
browser submissions cannot approve changed content. Never grant owner access to
an arbitrary signup; users:setOwner is an administrator-only internal mutation.
