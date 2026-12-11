# Issue #9 acceptance record

Checked December 10, 2026 (America/Los_Angeles), against the inherited issue #8
branch and development deployment `dev:posh-toucan-669` (nikema/ask-the-room).
No production deployment or owner role assignment was performed.

## Changes

- Seven synthetic owner-review stories exercise all three decision payloads,
  initial saved note/decision, failed-save draft retention, pending duplicate
  prevention, absent packet, changed-packet acknowledgment, and a packet revision
  arriving during a save. These mount the production `ReviewForm`; its connected
  wrapper still calls the existing server-authorized mutation.
- The last story reproduced a misleading success status for an obsolete packet.
  Logged before fixing; success messages now display only for their submitted
  revision. This is a feedback correction, not a backend authorization change.
- The isolated backend test now asserts the persisted explain-more note and
  unresolved decision/note/unreviewed state, in addition to its existing owner,
  anonymous, non-owner, stale-packet and revoked-session checks.
- GitHub Actions now runs unit tests, lint and the app build before the existing
  browser accessibility and Storybook build gates. Chromatic still waits for
  results and uses `exitZeroOnChanges: false`; no auto-accept or bypass.
- `TEST_BROWSER=firefox` or `TEST_BROWSER=webkit` selects another engine for the
  same Storybook suite. Default remains Chromium.

## Acceptance matrix

| Flow / surface | Observed check | Limits |
| --- | --- | --- |
| Backend/unit | 25 tests pass, including persisted review states and stale/session rejection | Isolated convex-test database; owner sessions are fixtures |
| Browser stories | 49 pass in Chromium, Firefox 162 and WebKit 27.2; interaction assertions plus axe | Synthetic callbacks; WebKit is not branded Safari or iOS |
| Builds | Lint, app build, static Storybook build pass | Storybook testing bundle has the existing size advisory |
| Real auth | T3 shared browser, default profile: synthetic non-owner signs in via `/build-log`, survives full navigation/reload, can moderate its own talk, signs out and returns to anonymous log | Real owner's credentials unavailable; no owner login or live review write claimed |
| Non-owner access | Fresh signup has owner=false; direct `buildLog.respond` rejects with “Only the owner”; browser shows denial and zero review forms | No arbitrary account was granted owner access |
| Build-log pagination | 10 initial rows → 12 unique rows; Tools & environment filter → 2 matching rows; All resets to 10 → loads 12 again | Read-only current dev data; concurrent new-entry arrival not measured here |
| Q&A profiles / pagination | Default speaker and incognito audience, synthetic talk P7TMNK: 23 seeded questions plus one UI question; audience loads 24 unique rows; a vote on page-two question 1 moves it to top in both views | Small functional check, no timing benchmark or load claim |
| Keyboard | From new audience document: Tab through brand and log link into textarea; type and Ctrl+Enter sends, clears draft, announces “Question sent.” and keeps textarea focus | Subsequent vote/moderation checks use pointer controls; not a complete keyboard-only audit |
| Realtime moderation | Speaker answers question 1, audience sees it in expanded Answered; speaker focus returns to question heading; closure reaches audience, disables asking and leaves voting enabled | Existing #7/#8 evidence covers hide, reopen, scheduler and draft retention |
| Narrow layout | 375×812 CSS viewport: audience, speaker and public build log show no horizontal overflow; desktop checked at 1280×800 | Resizing does not emulate touch, phone hardware or mobile browser UA |
| Screen reader / phone | Not performed | Requires actual assistive-technology and physical-device checks; axe/accessibility tree is not a substitute |
| Live owner review lifecycle | Pending | All three choices, note persistence and stale-packet behavior are covered by synthetic UI and isolated backend tests only; use a synthetic finding for live acceptance, never approve real findings as test data |

The browser helper `scripts/acceptance-probe.ts` is loaded explicitly through the
Vite dev server, not imported by the application. It guards the exact dev URL,
creates a synthetic non-owner account and 23 questions, tests denied review, fills
the sign-in fields without printing credentials, and revokes its setup API session.
The browser session was signed out separately. Synthetic talk P7TMNK remains on
dev, closed. No password/token is in this evidence record.

## Hosted evidence and baseline boundary

Inspected the existing accepted-baseline account before changing CI:

- [Original run 48713909880](https://github.com/prophen/ask-the-room/actions/runs/48713909880)
  remains failed, attempt 1, at 525d16a. Its build 2 reported accepted changes but
  exited 1; the acceptance actor/reason remains unknown.
- [Later hosted chromatic job](https://github.com/prophen/ask-the-room/actions/runs/48714776651/job/149746499146)
  at 803fb23 completed **build 4**, 10 stories/40 snapshots, no changes, exit 0.
  [Build 4](https://www.chromatic.com/build?appId=6b1b73f36de237ade34ff4b2&number=4)
  reports 20 tests unchanged. This establishes a later hosted success, not a retry
  of the exact original job or proof that accepting a baseline fixes accessibility.
- Predecessor [PR21 accessibility job](https://github.com/prophen/ask-the-room/actions/runs/48721167302/job/149767664446)
  passed. Its [Chromatic job](https://github.com/prophen/ask-the-room/actions/runs/48721159656/job/149767641782)
  completed [build 14](https://www.chromatic.com/build?appId=6b1b73f36de237ade34ff4b2&number=14):
  42 stories, 168 captures, 84 viewport tests, **66 unreviewed changes**, zero
  accepted/denied at inspection. It exited 1 for changes, not failed interactions.
- Hosted accessibility is already enabled: build 14 displays Accessibility among
  active test types and its GitHub UI Tests description says “visual and
  accessibility changes.” Inspected installed Chromatic 18.19.1 CLI code:
  `features.accessibilityTests.enabled` controls that description. No setting was
  toggled and no baseline was accepted. The public read-only view does not provide
  a detailed per-rule accessibility audit; local axe and GitHub's accessibility
  job are separately verified. Human visual acceptance remains outstanding.
- This branch at `ff699e8` completed
  [build 15](https://www.chromatic.com/build?appId=6b1b73f36de237ade34ff4b2&number=15):
  49 stories, 196 captures and 98 viewport tests. The initial GitHub description
  explicitly reported visual and accessibility checks running. The
  [accessibility/validation job](https://github.com/prophen/ask-the-room/actions/runs/48722557510/job/149772261309)
  passed. The [Chromatic job](https://github.com/prophen/ask-the-room/actions/runs/48722551448/job/149772241397)
  completed with exit 1 for **82 baseline changes awaiting acceptance**, with no
  reported failed interactions. These results predate the closed-story correction.
- Subsequent user feedback explicitly denied build 12's Questions:Closed at
  1280px. The upstream issue #6 thread identified nested story layout wrappers.
  Its correction `bd3f063` was cherry-picked here as `51419ab`: the shared
  decorator owns closed-state styling and the Closed story passes `open=false`,
  with no nested row/margin. The build-log export conflict was resolved by a fresh
  dev export (15 entries; no queued explain-more requests). This acceptance thread
  preserves the denial; no later build's completion is visual approval.
  After integration, all 49 Chromium stories, lint/typecheck and the static
  Storybook build passed. No backend code or deployment changed.

Scoped independent review found no blocking code/safety issue and independently
passed all 25 unit tests, the seven owner-review stories, lint/typecheck and diff
checks. It did not grant human visual approval or claim the pending checks passed.

## Evidence discipline and next checks

At start: 11 findings, no queued explain-more responses. New feedback finding
`j97431jr099c0b4c977mv2kzdh8kwd4k` was logged before the fix, then resolved after
validation; it remains unreviewed. The older Chromatic account was updated through
`entries:updateReviewPacket` and resolved through `entries:resolve` with the later
hosted evidence. No review decisions were written. BUILD_LOG.md is the export.

Owner acceptance needs the existing owner's sign-in, without resetting it or
assigning the role to a test signup. Use a clearly synthetic fixture if testing
live decisions; keep real finding review under Nikema's explicit control. Physical
phone, real screen reader, branded Safari and human visual baseline acceptance
remain open. Issue #9 is not fully accepted, and the sequential issue chain must
pause for the required owner input rather than claiming completion.

## Propagated layout corrections — December 11, 2026

Merged predecessor `origin/feat/issue-8-scheduled-intake` at `f3794a4`, including
#7's `c2466ed` integration of the user-denied layout corrections. Preserved the
#9 review-status fix and all seven owner-review stories. Audience Closed retains
one shared layout and its new explicit row/margin assertions. Speaker
ClosedAndReopened now owns its page row without an outer duplicate. ShareTalk's
story uses a deterministic example origin; production defaults to the real origin.
The global Storybook afterEach assertion rejects `.record .row` in every story.

Merge conflicts were limited to the audience story's added assertions (kept) and
BUILD_LOG.md (fresh verified dev export: 17 entries, no explain-more requests).
Validation after integration: all 25 unit/backend tests, all 49 Chromium
interaction/accessibility stories including the global nesting guard, lint,
app build and static Storybook build passed. The existing Storybook bundle-size
advisory remains. No backend deployment, review decision, visual acceptance or
GitHub PR merge was performed. Existing denials remain pending human re-review;
passing structural checks is not visual approval. No successor thread exists
from #9; none was created for this correction.

## Owner feedback — December 11, 2026

Nikema reported that owner sign-in survived reload, sign-out removed the controls,
and signing back in restored access. These are user-reported browser checks, not
observations from the agent's separate browser profile. The public dev query
confirmed her explain-more response on “Repeated nested closed-state story layout”
with the note “Is this fixed now for future builds?” and reviewed=false. She later
reported choosing clear-and-fair. No agent review decision was submitted.

At her request, the note editor now starts empty and clears only after a successful
save. Saved response notes remain rendered in the entry record. Failed saves retain
the draft. Updated existing stories check all three successful saves clear the
editor, initial saved data does not refill it, and failed saves keep the text.
All seven owner-review stories, lint/typecheck and app build passed. This initial change did not add review history; the follow-up below addresses it.


## Review history follow-up — December 11, 2026

Owner responses now append an immutable history event in the same transaction as
updating the current response. Resolution and packet edits preserve legacy saved
responses before invalidation. Public readers can expand Review history to see
paginated decisions, notes, timestamps and packet revisions. Earlier decisions do
not approve a changed packet. Owner authorization remains unchanged; maintenance
recovery is component-only, with no browser mutation exposed.

On verified development posh-toucan-669, preserved existing saved responses and
recovered the previously captured explain-more note “Is this fixed now for future
builds?” with its observed timestamp. It is explicitly labeled recovered, with
provenance. The later clear-and-fair response remains current. Live assertions
confirmed every current response, review flag, revision and all counts were
unchanged by preservation/recovery. See docs/review-history/recovery-validation.json
and recovered-explanation-request.json. Other overwritten responses cannot be
reconstructed without evidence. History references packet revisions; it does not
snapshot earlier packet contents.

Validation: 27 backend/unit tests, 52 Chromium Storybook interaction/accessibility
tests, lint, app build, static Storybook build, and development deployment with
component typecheck passed. Independent scoped review found no blockers and
independently passed 9 build-log tests and 3 history stories. Direct legacy migration
through each mutation path was inspected rather than separately tested; preservation
and recovery idempotency and unchanged current approval/counters were tested.
No new physical-device, screen-reader or branded Safari testing, production deploy,
owner decisions or visual baseline acceptance was performed by the agent.
