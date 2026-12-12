# Optional scheduled intake closure

Issue #8 adds an optional closing time to the speaker view. Auth 2.1 and specific
talk ownership protect every schedule/cancel operation. Closed talks must first
be reopened; scheduling never reopens intake implicitly. A date must be a finite
integer epoch timestamp in the future and within one year of server time.

Saving replaces the pending job atomically with the talk update. Canceling,
manual closing, and manual reopening clear the schedule and advance its revision.
An internal scheduled mutation closes only if its revision is still current and
its deadline has arrived. It clears the schedule and advances the revision again,
so obsolete/repeated execution cannot override later decisions. The job never
cancels itself (disallowed since Convex 1.50). Optional schema fields preserve
existing talks. No new indexes, components or polling are needed.

Manual and scheduled writes serialize on the talk document. If closure commits
first and a manual reopen follows, the talk is open. If manual reopen commits
first, it invalidates the old job. Separate intentional schedule saves use
last-committed-write semantics. A client with an incorrect clock can receive a
server validation error. Closure is scheduled work, not a hard realtime deadline;
questions can still arrive until the closure mutation commits. Voting stays open.

The control interprets input in the browser timezone, shows the interpreted date
and UTC offset, rejects nonexistent spring-forward local times, and explains that
repeated fall-back times select their first occurrence. It does not provide a
selector for the second occurrence or another timezone. The backend stores an
absolute instant, so another browser timezone does not change the scheduled job.

## Validation — December 10, 2026 (America/Los_Angeles)

- 25 unit/backend tests passed: ownership/session denial, invalid timestamps,
  closed-talk scheduling rejection, replacement/cancellation, manual overrides,
  missing talks, early/overdue obsolete/repeated jobs, real convex-test scheduler
  execution, continued votes and blocked new questions. The overdue obsolete-job
  assertion exercises the revision guard independently of the deadline guard.
- DST subprocess test explicitly uses America/Los_Angeles: spring gap and invalid
  dates rejected; fall fold maps to the first occurrence. Not an exhaustive
  historical timezone-data test.
- 42 Chromium Storybook accessibility/interaction tests passed, including six
  new automatic-closure stories. Lint, app build and static Storybook build passed.
- `npx convex dev --once --typecheck-components` succeeded against verified
  nikema/ask-the-room dev:posh-toucan-669. No production changes.
- `scripts/smoke-scheduling.mjs` creates its own synthetic dev account/talk,
  keeps random credentials in memory and revokes browser/API sessions. Live
  Chromium speaker and audience views reflected automatic closure; audience
  observation was 208 ms after the chosen time. Reading/voting and audience draft
  preservation passed. Browser save/cancel and denied anonymous/other-speaker
  scheduling passed. No horizontal overflow at 375/1280/1920px, no page errors.
  Synthetic talk MWJ8YF remains. Raw results: issue-8-smoke-results.json.
- Scoped native agent review independently passed the original 24 tests and found
  the DST normalization omission. Logged before fixing; validated resolution
  remains unreviewed. Also logged a failed test-clock rewind before changing the
  test to monotonic time. Exact convex-test clock internals remain uncertain.
- Start queue: nine entries, no explain-more responses. Final export has eleven;
  only the existing explicit clear-and-fair decision is reviewed. No owner review
  decisions were written.

Installed Convex 1.51.2 docs read: what-to-use-when.md,
scheduling/scheduled-functions.mdx, functions/internal-functions.mdx,
functions/mutation-functions.mdx, functions/validation.mdx.

Limits: one live scheduling sample, not a latency guarantee or production load
test. No physical phone/projector, Safari/Firefox, screen-reader audit, exhaustive
races, owner credential use or human visual acceptance. Predecessor PR20's
Chromatic build13 published/tested 36 stories and 144 snapshots; accessibility
passed, while UI Tests reported 54 baseline changes requiring review. No baseline
was accepted or bypassed. Issue #8 PR CI status is reported in the handoff.

## Propagated visual correction — December 11, 2026

Merged predecessor PR20 commit c2466ed after Nikema denied the recurring nested
closed-state layouts. This includes issue6 fixes through 745ffe2: the corrected
audience closed story and deterministic ShareTalk story origin, plus the speaker
closed/reopened story fix and global Storybook afterEach assertion rejecting
`.record .row`. Scheduling controls and backend code were preserved.

The only merge conflict was the portable log snapshot; a fresh read-only export
resolved it with all 17 current entries. No explain-more responses were queued.
All 25 unit/backend tests, 42 Storybook accessibility/interaction tests (including
the global nesting guard), lint and app build passed after integration. No new
physical-device or visual acceptance is claimed; predecessor viewport evidence
is recorded in docs/issue-7-speaker.md. No Chromatic baseline was accepted, and
no PR was merged through GitHub. Propagate this corrected predecessor to existing
successor branches so the denied layout cannot recur from an outdated base.
