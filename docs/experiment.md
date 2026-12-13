# Experiment record

Started December 10, 2026 (America/Los_Angeles).

- Agent: Codex harness in T3 Code, gpt-6-astra, medium reasoning effort.
- Scaffold: create-convex 0.0.50, React + Vite, no auth for the log-first milestone.
- Convex: 1.51.2. Exact dependencies are recorded in package-lock.json.
- Original prompt: baseline-prompt.md; supplied plan: demo-plan.md (edited for publication; the agent read the original).
- AI context: `npx convex ai-files install` completed. Managed AGENTS.md read, followed by version-matched what-to-use-when, components/authoring, and database/pagination docs. Installed component skill also consulted.
- MCP: registered `npx -y convex@latest mcp start` through T3's MCP configuration tool. Tool availability/use in this session is not yet verified.
- Baseline limitation: this is not a controlled AI-files-and-MCP-only run. The agent read the supplied plan and fetched the official AI overview and component authoring pages before implementing. No claim of an uncontaminated baseline should be made.
- Setup observation: create-convex offered to remove files when run in this nonempty repository. Declined and scaffolded in a temporary child folder, then moved the scaffold while preserving README and Git history.

Milestone scope: setup and the live build-log component. Talk schema, audience flows, speaker authentication, scheduling, production deployment, and case study remain subsequent work.

## First-slice validation

Completed December 10, 2026:

- Created the `ask-the-room` Convex project and development deployment using the existing CLI login. No production deployment or frontend hosting was created.
- `npx convex dev --once --typecheck-components`: passed; local buildLog component installed.
- `npm run build`: passed.
- `npm run lint`: passed after correcting the explicit-table patch calls.
- `npm test`: three passing tests for cross-component pagination/filtering/counts, review reset on resolution change, and rejected writes leaving counters untouched.
- Actual dev backend: two distinct cursor pages returned through the public app wrapper; cause filtering returned the expected entry.
- Actual dev backend: a ConvexClient subscription received the updated resolution after a CLI component mutation; no polling.
- An unauthenticated HTTP attempt to call `components/buildLog/entries:add` was rejected as not a public function. The app exports no write wrappers. This is a smoke check, not a security audit.
- Two real snag entries inserted, both unreviewed, then exported to BUILD_LOG.md.
- Frontend dev server started at http://127.0.0.1:5173. Browser rendering and phone layout have not been visually verified.
- MCP server configuration succeeded, but the new tools did not appear in this turn's tool inventory. Backend work used the Convex CLI; MCP execution is not claimed.
- `npm audit` reports five moderate findings in the dev-only ESLint dependency chain through minimatch, with no automatic fix available. Review before the production milestone; no production dependency findings were reported.

The first two milestones are implemented, with browser acceptance checks outstanding. Next: indexed talks/questions/votes and the live audience flow. The remaining multi-day plan has not been completed.

## Design direction

December 10, 2026: Nikema chose the Margin direction with Signal's closed state from three studies made by Claude Opus 5.5 in a separate T3 Code thread. Decision, rules and studies: `design/README.md`.

- Applied to `/` and `/build-log` only. That change touched no Convex function, schema or data. Audience, projector and speaker screens are design studies.
- Rendered both routes in headless Chrome against the dev deployment: the log at 375, 800, 1280 and 1800px, the home page at 375 and 1280px. No horizontal overflow or console errors; cause filtering and expanding an entry worked. This covers the browser check listed as outstanding above, but not a physical phone, Safari or Firefox.
- The reviewed-entry layout was checked with temporary page content only. Both real entries remain unreviewed.
- Follow-up the same day, at Nikema's request: `buildLog.counts` now returns a reviewed count per cause, so the tally fills reviewed entries in blue. The new counter field is optional; rows written earlier read as zero, which was correct because no entry had been reviewed. Pushed to the dev deployment; five component tests pass, including repeated reviews, un-reviewing, review reset by `resolve`, and older counter rows. No real entry was marked reviewed.
- Decision: upvotes stay open after the speaker closes questions.

## Review packet update — December 10, 2026

Added plain-language review packets to both existing dev entries: what happened,
evidence, proposed interpretation, and uncertainty. Corrected Explicit table IDs
from agent-ignored-docs to other, since evidence does not establish that an
instruction was read and ignored. During packet preparation, confirmed the older
patch example in the installed skill's references/advanced-patterns.md:94; this
supports the presence of the example, not a claim it caused the original choice.
Original snag inputs remain unchanged as history; docs/review-packets and the
export contain the correction. Both entries remain unreviewed.

The UI now explains review as finding an account clear and fair to publish,
with chat responses for agreement, more explanation, or leaving it unresolved.
Public access remains read-only. A component mutation updates packets and moves
cause counts atomically, clearing review if the packet or interpretation changes.

Validation: dev deploy with component typechecking, six automated tests, lint,
and frontend build passed. Public dev queries returned both packets with
reviewed=false and consistent corrected cause counters. No browser visual check
was performed for this update. Preserved the Margin design and reviewed counters
from the parallel design thread.

## Owner review controls — December 10, 2026

Implemented owner sign-in with Convex Auth 2.1.0 and username/password, as requested
in the original plan. Accounts start with owner=false. An administrator-only
internal mutation assigns the owner role; the public review mutation checks an
active auth-core session and the stored role on every write.

Each packet has three responses and an optional public note (2,000 characters).
Only clear-and-fair sets reviewed=true; explain-more and unresolved clear it.
Explain-more is a persisted request for the next build session, not an automatic
agent invocation. Saved responses are visible publicly and included in exports.
Packet/resolution changes increment a revision, clear previous responses and
review state, and cause stale submissions to fail. The UI preserves a draft note
when a packet revision changes and requires acknowledgement of the new packet.

Validation: seven automated tests, frontend build, and lint passed. Tests cover
anonymous and non-owner rejection, role assignment, review decisions and notes,
long-note rejection, stale packet rejection, and sign-out revocation. The auth
permission test uses actual auth-core sessions seeded in the isolated test DB;
password hashing is not covered locally due to the recorded WASM loader issue.
A deployed smoke check confirmed public reads and anonymous review rejection.

The owner's credentials were supplied through T3's private credential card and
used without printing credentials or tokens. The owner account was created and
assigned its role on the dev deployment. Deployed sign-up, password sign-in, owner
lookup, and session revocation were verified by the provisioning script. The
browser sign-in form and reload persistence still need a real-browser check.
No findings were marked reviewed. Three findings remain unreviewed, including
the auth test-environment snag added during this work.

## Chromatic and accessibility setup — December 10, 2026

Added Storybook 11.0.4, Chromatic CLI 18.19.1, the Storybook Accessibility and
Vitest addons, and a GitHub Actions workflow. Existing Home, LogEntry and Tally
components are exported for ten synthetic stories without live backend access.
Chromatic is configured for 375px and 1280px snapshots. The local accessibility
suite uses Playwright Chromium and fails on axe violations.

Validation: ten browser story tests, seven existing backend tests, lint, the app
production build, and the static Storybook build passed. Storybook emitted a
bundle-size advisory for its testing UI. No meaningful new snag was observed.
This work did not change backend code or mark any findings reviewed.

Follow-up: saved the supplied project token as the GitHub Actions secret
CHROMATIC_PROJECT_TOKEN and successfully ran Chromatic build 1. It published
ten stories across three components and captured twenty snapshots. Chromatic
automatically accepted this first baseline. Published Storybook:
https://6b1b73f36de237ade34ff4b2-cxyafyxuje.chromatic.com/

Limits: hosted accessibility testing has not been verified; enable Accessibility
tests in Chromatic project settings before the next build. The workflow changes
are still local, so automated GitHub runs have not been verified. The stories
cover public components, not owner authentication, review mutations, or live
pagination. Keyboard/screen-reader acceptance and cross-browser testing remain
outstanding.

## Q&A schema and indexed helpers — December 10, 2026

Issue #3 adds talks, questions, and votes with required ownership fields, literal
question states, and the three planned indexes. Server-only helpers normalize
six-character ASCII join codes, paginate ranked questions by talk/status, and
look up votes by question/voter. No public Q&A endpoint or UI was added.
Decisions, denormalized voteCount contention tradeoff, and future mutation
responsibilities are recorded in docs/qa-data-model.md.

Validation: 11 backend tests passed (four new focused tests), lint and frontend
build passed. `npx convex dev --once --typecheck-components` succeeded against
verified dev:posh-toucan-669 (nikema/ask-the-room); its output listed all three
added indexes. A subsequent Convex MCP tables read confirmed their deployed
fields and required ownership/status validators. Independent scoped agent review
found no blockers and also ran all 11 tests successfully.

No meaningful new snag was observed. Existing npm audit findings remain outside
this schema change. No explain-more responses were queued at the start; the four
existing findings were exported to BUILD_LOG.md without approving them.
No production deployment, browser test, live Q&A fixture write, or concurrent
vote test was performed. Runtime rejection tests ran in convex-test; deployment
metadata confirms the schema exists but is not a live invalid-write test.

## Speaker creation and sharing — December 10, 2026

Issue #4 reuses Auth 2.1 for speaker signup/sign-in and adds `/start`, a
server-authorized create mutation, and `/t/:code/speaker` with a join code and
copyable audience link. A minimal `/t/:code` landing page resolves the link;
questions, votes, moderation and join-by-code entry remain later issues.
Accounts still start owner=false; talk ownership does not grant log-review access.

Creation trims titles to 1–120 characters, derives the speaker from the active
session, and checks a six-character code by index before insertion in the same
transaction. Ten collisions fail without inserting. The alphabet omits ambiguous
characters; codes are public join identifiers, not authorization secrets. Public
lookup returns only title, code, intake state, and whether this viewer owns it.

Validation: 14 backend tests, 14 Storybook accessibility/interaction tests, lint,
and app build passed. Dev push with component typechecking passed against
nikema/ask-the-room dev:posh-toucan-669. A live HTTP smoke check exercised signup,
owner=false, creation, title validation, normalized public lookup, sign-in and
session revocation. It left synthetic talk TGT83H and its non-owner account on
dev; random credentials were held only in memory and sessions revoked. The
script explicitly guards the dev target. No production change was made.

Independent scoped review found a title-loss path when session loss unmounted
the form. Logged before fixing, then resolved after a browser story verified
hide/restore preserves the title. The finding remains unreviewed. Also corrected
invalid-username feedback to avoid asserting a narrower rule than Auth 2.1.
The start-of-work export had no explain-more requests; it contained one existing
clear-and-fair response from Nikema. No review decisions were written by the agent.

Limits: auth/route navigation has not been exercised end to end in a browser,
and no physical-device check or concurrent live creation test was run. Clipboard
success/failure and mutation failure use synthetic Storybook stubs. Collision
retry/exhaustion tests are deterministic isolated tests, not a load test. Existing
owner authorization/review tests pass; the owner sign-in UI was left unchanged.
Installed docs read: what-to-use-when.md, functions/mutation-functions.mdx,
functions/validation.mdx, and auth/convex-auth/methods/username-password.mdx.

## Audience joining and live questions — December 10, 2026

Issue #5 adds normalized code entry, anonymous per-browser identity, a 280-character
ask form, and paginated reactive unanswered/answered lists. Public queries restrict
status to unanswered/answered and redact author IDs. Server mutations enforce body
and browser-ID boundaries, talk existence, and open intake in one transaction.
Closing intake keeps the draft visible and turns the continuous margin to ink;
voting is a separate issue and is not disabled by closure.

Validation: 16 backend tests, 24 Storybook accessibility/interaction tests, lint,
app build, and dev push with component typechecking passed. Target was verified as
nikema/ask-the-room dev:posh-toucan-669. A headless Chromium check at 375px used two
tabs in one context and a separate browser context: IDs matched within the first
context and differed in the second. A submitted question appeared in the second
context in 193 ms, then 188 ms on a repeat run (submission initiation to visible
text). Keyboard submission, focus return, cleared successful draft, collapsed
Answered, normalized home join, not-found state, and no horizontal overflow or
page errors passed. Synthetic questions remain in dev talk TGT83H.

Independent scoped review passed backend boundaries but found a first-open identity
race by code analysis. Logged before fixing; initialization now uses Web Locks
when supported and submissions reread the stored ID. A regression story verifies
that a changed identity is used; the live check concurrently opened the two tabs.
The finding was resolved after validation and remains unreviewed. No explain-more
responses were queued at the start. No owner review decisions were written.

Limits: no physical phone, Safari, Firefox, screen-reader audit, or exhaustive race
test. Separate Chromium contexts simulate profile separation, not a manually opened
private window. Browsers without Web Locks use a read/create fallback, so concurrent
initialization is not guaranteed there. Submission refresh avoids retaining a stale
mount-time ID. Storage-denied, mutation-failure, closure/draft and loading/empty
states use synthetic stories; closed/nonexistent/invalid writes and hidden-query
rejection use isolated backend tests, not live speaker controls. Browser IDs can be
replaced or forged and provide no authentication. No voting, production change,
formal human approval, or hosted Chromatic acceptance is claimed.

Installed docs read: what-to-use-when.md, functions/mutation-functions.mdx,
functions/validation.mdx, database/pagination.mdx. Preserved Auth 2.1, buildLog,
owner review controls, Margin rules and Storybook/Chromatic setup.

## Transactional audience voting — December 10, 2026

Issue #6 adds indexed atomic vote toggles, personal vote state, and optimistic
counts/ranking with server reconciliation. Answered questions accept votes and
intake closure does not disable voting. Hidden, missing and cross-talk questions
reject writes. Browser IDs remain spoofable demo identity.

Validation: 20 unit/backend tests, 28 Storybook interaction/accessibility tests,
lint, build, and verified dev push with component typechecking. Three separate
Chromium contexts changed ranking in two subscribed views. Real Convex client
rollback after deliberate validation rejection produced 3 → 4 → 3. Twelve-way
bursts using distinct IDs then one shared ID both succeeded (655/749 ms); final
count 12 matched 12 unique stored vote rows. Internal retries are not exposed and
remain unknown. This is not a production load test. Full evidence, scripts and
limits are in docs/issue-6-voting.md and docs/issue-6-vote-results.json.

Scoped review found a selected-button accessible-label mismatch; local axe found
contrast failure. Both logged before fixes, corrected and validated, unreviewed.
Also logged predecessor Chromatic Storage Unavailable interaction failures with
an uncertain timing interpretation; added an async alert wait, with hosted
resolution still unconfirmed. No queued explain-more responses at start, owner
review decisions, production changes, physical-device evidence or human visual
acceptance. Preserved Auth 2.1, buildLog, owner controls and the Margin design.

## Speaker moderation and intake — December 10, 2026

Issue #7 adds the live ranked speaker view, projector-scale top question,
answer/hide controls and close/reopen intake. Active-session and specific-talk
ownership checks run on every mutation. A stale answer cannot republish a hidden
question. Closure preserves reading/voting and audience drafts.

Validation: 22 backend/unit tests, 36 Storybook interaction/accessibility tests,
lint, build and verified dev push passed. Scoped review found no blocker.
Live headless Chromium sign-in/out, direct denied mutations, answer/hide,
close/reopen and voting while closed passed. No overflow at 375/1280/1920px.
Full evidence and limits: docs/issue-7-speaker.md and issue-7-smoke-results.json.
No physical-device, screen-reader or production verification is claimed.

The start queue had no explain-more responses. Inherited Chromatic build 12
completed without the prior Storage Unavailable interaction failure; its log
entry is resolved but remains unreviewed and its timing cause provisional.
Visual baseline acceptance remains Nikema's decision. No owner decisions written.

## Optional scheduled closure — December 10, 2026

Issue #8 adds speaker-authorized closing time, atomic replacement/cancellation,
and an internal revision-guarded scheduled mutation. Manual close/reopen cancels
pending closure; votes stay open. Browser timezone/offset and DST behavior are
explained beside the control. Existing auth, owner controls and design remain.

Validation: 25 unit/backend tests, 42 browser story tests, lint, app/Storybook
builds and verified dev push passed. Live headless Chromium showed both subscribed
views close, audience observation 208 ms after the chosen time, preserved draft,
continued voting, browser save/cancel, and rejected anonymous/other-speaker writes.
Evidence and limits: docs/issue-8-scheduling.md and issue-8-smoke-results.json.
No physical-device, screen-reader, production or human visual acceptance claim.

Scoped review found DST normalization; logged before correction and resolved
following timezone-specific regression tests. A test-clock rewind failure was
also logged and resolved after a monotonic-time regression passed; its exact
internal mechanism remains uncertain. Both entries remain unreviewed. No queued
explain-more responses or owner review writes. Predecessor PR20 still awaits
Chromatic baseline review; no visual acceptance or bypass was performed.

## Acceptance coverage — December 10, 2026

Issue #9 adds seven synthetic owner-review stories and strengthens persisted
decision assertions. A deferred-save story reproduced an obsolete success message
after packet revision; logged before fixing and resolved after validation, still
unreviewed. CI now gates unit tests, lint and app build as well as the existing
Storybook accessibility/build checks; visual acceptance policy is unchanged.

25 unit/backend tests and 49 stories in each of Chromium, Firefox and WebKit
passed, as did lint and both builds. Shared-browser default/incognito profiles
verified real non-owner sign-in/reload/sign-out, owner denial, build-log pagination
and filter reset, question pagination, keyboard submission, live ranking/answer/
closure and 375px layouts. This is not a physical-device or screen-reader test.
Live owner review writes still require owner credentials; no owner role was granted
and no real finding was approved. Full matrix and hosted run evidence:
docs/issue-9-acceptance.md. Issue acceptance remains incomplete pending those limits
and human baseline review. No explain-more responses were queued at start.

## Component reuse and evidence handoff — December 11, 2026

Issue #10 installed a source copy of buildLog in a minimal second Convex app on
an isolated anonymous local backend. Fresh host/component generation and component
typechecking succeeded. The real backend smoke passed add/list/counts, paginated
history, string IDs, host owner checks, all review decisions, stale revisions,
counter transfers and resolution invalidation. CLI identities are administrator
simulations, not browser/password/JWT sign-in evidence. Only synthetic fixture
records were approved; the local backend was stopped afterwards.

MCP status, public list/count queries and function metadata calls executed
successfully after configuring this worktree's known dev deployment. The first
missing-selector failure, CLI empty-null output assumption, pagination completion
assumption and installed expert-skill ID exception were logged before corrections
and resolved after validation, all unreviewed. No current explain-more requests
were queued at the start. Existing reviews/history were preserved.

The portable Markdown and JSON export now reconcile original inputs with later
field corrections and are checked against live entries, counts and history.
27 unit/backend tests, lint/typecheck, app build, and the independent host's live
smoke passed. Exact commands, evidence classes and limits:
[issue-10-evidence.md](issue-10-evidence.md) and
[build-log-reuse.md](build-log-reuse.md). Manual acceptance from issue #9 is
inherited, not repeated. No chosen-design change, production deploy, npm publishing,
or issue #11 work. The original uncontrolled-baseline caveat still applies.

## Sample and release preparation — December 12, 2026

Issue #12 adds an internal idempotent sample setup, a non-destructive presentation
reset, public discovery, explicit invented-question labels and release docs. No
invented votes or sample findings enter the evidence log. Reset preserves visitor
questions/votes, other talks and evidence. Existing known owners are reused;
no user creation, owner grants or credential resets were performed.

MCP confirmed dev posh-toucan-669 and prod beaming-pika-848. Dev push/typechecking,
30 unit/backend tests, lint, app/Storybook builds and 56 Chromium stories passed.
Live dev setup/reset and expected-denied public maintenance calls passed with
unchanged users and complete evidence/history. The smoke left one labeled dev
visitor question and removed only its own vote. Production sample/deployment
acceptance remains pending explicit approval; no new production browser, phone,
VoiceOver or load acceptance is claimed. Details: `issue-12-release.md`.

Production public export now includes 33 records (32 real findings and one labeled
authorization fixture), two reviewed, no queued explanation requests and four
history events. Preserved the newer live entry and its original input. Two new
real findings were saved locally before correction and remain unreviewed in
`docs/entries/pending/`: stale release docs and published assets absent from main.
The prepared artifact preserves byte-identical live share assets and metadata.
No production finding write or review decision occurred. Existing unresolved
findings/history and the uncontrolled-baseline caveat remain intact.


## Approved issue-12 production release — December 12, 2026

Nikema approved production deployment, sample setup, findings, backup and
verification. Published merged PR #27 commit 9d2fa3a to beaming-pika-848 as hosting
release c190ba95-6c14-45ef-a74e-ceced746107f after a private database/storage backup
and prior-frontend archive. Seeded SAMPLE with five labeled invented questions,
zero votes and the existing known owner; repeated setup was unchanged.

Desktop browser home/sample navigation, submission, cross-profile vote/unvote
updates, answered-state example, reload, 375/1280px overflow checks and signed-out
sign-in gates passed. A labeled verification question remains; its test vote was
removed. Password/owner moderation acceptance remains inherited from issue #11.
Public-access checks passed. No physical-phone, VoiceOver, load, exhaustive audit
or backup restore claim is added.

Published the two prepared findings unreviewed and used entries:resolve after
validation. Export: 35 records (34 real findings plus one synthetic fixture), two
reviewed, zero explain-more requests, four history events. All previous records
and history remain exactly unchanged. All pre-release root users/talks/questions/
votes also remain unchanged. No account creation, role change, credential reset,
evidence import or review approval occurred. Details: `issue-12-release.md`.

## Case study draft — December 12, 2026

Issue #14 drafted the case study in `docs/case-study/` with Claude Opus 5.5 in
T3 Code, for Nikema's review. Read-only checks: the production public log (35
records = 34 real + one synthetic fixture; nine reviewed; zero explain-more;
11 history events) exactly matched the committed snapshot. Upstream
`convex/agent-skills` main still contains both conflicting instructions. Images
are frames from the hash-verified final video export plus signed-out live
screenshots. At Nikema's request, convex/agent-skills#41 and #42 were filed;
the third report stays unfiled. No production writes,
review decisions, deployment or publication. No meaningful new snag was
observed. Nikema then confirmed the agent for every issue (gpt-6-astra via
Codex) and the video design model (Claude Opus 5.5); the MCP version is stated
as 1.51.2, inferred from npm release dates. Details: `case-study/evidence-check.md`.
