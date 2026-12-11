# Speaker moderation and intake

Issue #7 adds the live speaker controls to `/t/:code/speaker`. The first ranked
unanswered question uses responsive projector-scale typography, with the remaining
questions below it and answered questions in a collapsed section. Share controls
remain available. Empty/loading states, mutation errors, pending-click guards,
and focus return after removing a question are covered by stories.

`talks:setIntake` and `questions:setStatus` resolve the active Auth 2.1 session,
verify the app user exists, and compare the specific talk's speakerId. Moderation
also checks the question's talkId. No browser identity or owner-review role grants
speaker permission. Hidden questions cannot become public through a stale answer
request. Writes set an explicit state; repeat answer/hide requests are idempotent.
Public paginated queries remain redacted and omit hidden questions. Closing intake
only blocks asking; voting on unanswered/answered questions remains available.

## Observed validation

- 22 backend/unit tests pass, including anonymous, forged audience identity,
  different speaker (even with build-log owner role), cross-talk ID and revoked
  session rejection. Tests cover closed asking, open voting, repeated status
  writes, hidden protection, missing questions and reopening.
- 36 Storybook accessibility/interaction tests pass, including eight new speaker
  stories. The scoped review found no blocker and independently ran 22 unit tests.
  Its fixture feedback was corrected: max title length now has coverage and the
  closed-intake story has no contradictory open-state margin label.
- Lint, app build, and dev push with component typechecking passed. Deployment
  output confirmed nikema/ask-the-room dev:posh-toucan-669.
- `node --env-file=.env.local scripts/smoke-speaker.mjs` with Vite on 5175 passed
  browser sign-in/out, live answer/hide, close/reopen, preserved audience draft,
  voting while closed, and direct anonymous/other-speaker mutation rejection.
  Closure appeared in 205 ms and answered content in 227 ms. No horizontal overflow
  at 375, 1280 or 1920px; no page errors. See issue-7-smoke-results.json.
- Temporary credentials stayed in memory. API and browser sessions were revoked.
  Synthetic dev talk 27L5DV and its questions/accounts remain for evidence.
- Inherited PR19 Chromatic build 12 completed all 28 stories and 112 snapshots,
  reporting only 38 baseline changes needing review. The prior Storage Unavailable
  interaction failure no longer appeared. Its log entry was resolved, still
  unreviewed, with timing retained as a provisional explanation.

## Limits

No physical phone/projector, Safari/Firefox, screen-reader, large multi-page stress
or production test. No human visual acceptance or owner review decision was made.
Headless Chromium checks establish layout bounds and reactive behavior, not
readability across a real venue. New hosted checks are recorded on the issue PR.
No production changes. Browser IDs remain spoofable demo identity.

Installed docs read: what-to-use-when.md, functions/mutation-functions.mdx and
functions/validation.mdx under node_modules/convex/docs. Preserved Auth 2.1,
owner review controls, buildLog, Margin styling, and Storybook/Chromatic.

## Denied closed-state snapshots — December 11 follow-up

Nikema denied the two 1280px build 13 closed-state snapshots. Both fixtures nested
page rows inside their decorators' content columns, creating an inset dark block
and squeezed controls. The earlier label correction did not fix that structure.
The audience fix existed on the predecessor branch but had not reached this one.

Merged the updated predecessor, including its audience layout correction and
stable share-story URLs. The speaker closed story now owns a single page row.
A global Storybook afterEach assertion rejects any `.record .row` nesting, covering
new stories as well as these two. All 36 stories, lint and build passed. Playwright
rendered each closed story at 375 and 1280px: one page row, zero nested rows, no
horizontal overflow. Inspected desktop captures showed one continuous margin.
Hosted rerun and visual acceptance remain pending. Logged before fixing as entry
j9702acbkhahqwmh1ye0rjxakh8kxyzr; resolved after local validation, unreviewed.
