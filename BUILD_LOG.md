# Build log

Exported 2026-12-11T05:39:13.134Z. Cause classifications are provisional until reviewed by Nikema.

## Review status after a packet revision

- Entry: j97431jr099c0b4c977mv2kzdh8kwd4k
- At: 2026-12-11T05:33:46.021Z
- Phase: ui
- Cause: other
- Reviewed: false
- Docs answered: did-not-look

**Task:** Check owner review controls while a packet changes during a save.

**First attempt:** Added a synthetic Storybook test that starts a deferred review save, receives a newer packet, acknowledges it, then completes the earlier save.

### Review packet

**What happened:** An old review save could display Saved as reviewed after a newer packet arrived and was acknowledged, even though that newer packet had no selected response.

**Evidence:**

- src/ReviewControls.stories.tsx RevisionDuringSave: initial Chromium run had 6 passing stories and this one failing.
- The failing assertion found <p role=status>Saved as reviewed.</p> after the synthetic deferred request completed.
- ReviewControls set success text after await respond without associating it with a packet revision.

**Proposed interpretation:** The client success message was not tied to the revision that was submitted. A delayed completion could therefore describe an older packet while a newer one was displayed.

**What’s uncertain:** Reproduced with a synthetic deferred callback, not a live owner session. This does not establish an unauthorized backend review; the server checks revisions. Real network timing frequency is unknown.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> Revision During Save failed: expected no Saved as reviewed status, but the earlier request displayed it for the newer packet.

**Resolution:** Tied success feedback to the submitted packet revision. The deferred-save/revision/acknowledgment regression now passes, as do all 49 Chromium Storybook interaction/accessibility tests and 25 unit/backend tests. No live owner review was performed; the timing reproduction remains synthetic.

## Scheduled-job test clock

- Entry: j974s6qp79hw73pq9etx3zpa358kxghr
- At: 2026-12-11T05:28:48.027Z
- Phase: tests
- Cause: other
- Reviewed: false
- Docs answered: did-not-look

**Task:** Exercise an obsolete job after a replacement deadline.

**First attempt:** Moved fake system time forward, invoked a stale job, then moved time backward to continue the existing test.

### Review packet

**What happened:** A strengthened regression test failed when it tried to reuse a timestamp after rewinding the fake clock.

**Evidence:**

- npm test: 24 passed, one failed at convex/talks.test.ts:355 after vi.setSystemTime(realNow).
- Failure came from the future-time validation in talks:setClosingTime.
- Moved the overdue stale-job assertion to the end of the test with time advancing only forward. All 25 unit/backend tests pass, including rejection of an obsolete revision when both old and current deadlines have passed. The exact internal clock behavior remains unestablished.

**Proposed interpretation:** The test mixed forward and backward time travel in a stateful Convex test context. Keeping time monotonic should avoid depending on rewind behavior.

**What’s uncertain:** The exact clock behavior inside convex-test has not been established. This failure does not establish a production scheduling defect.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> The next scheduling call rejected the timestamp as past with Choose a future time within the next year.

**Resolution:** Moved the overdue stale-job assertion to the end of the test with time advancing only forward. All 25 unit/backend tests pass, including rejection of an obsolete revision when both old and current deadlines have passed. The exact internal clock behavior remains unestablished.

**Evidence:** convex/talks.test.ts; src/localClosingTime.test.ts; docs/issue-8-smoke-results.json

## Scheduled closure daylight-saving time

- Entry: j97asfvjpqg24fv2qfj4j2crd98kx5s3
- At: 2026-12-11T05:27:53.030Z
- Phase: ui
- Cause: other
- Reviewed: false
- Docs answered: did-not-look

**Task:** Interpret a speaker’s local closing time without silently changing it.

**First attempt:** Parsed datetime-local with new Date and displayed the resulting instant before saving.

### Review packet

**What happened:** Scoped review reproduced a nonexistent spring-forward time being silently shifted by the initial parser.

**Evidence:**

- src/ClosingTime.tsx initial parser used new Date(draft).getTime().
- Scoped reviewer reproduced TZ=America/Los_Angeles: 2027-03-14T02:30 becomes 03:30 PDT / 10:30Z.
- Added local-field round-trip validation rejecting nonexistent dates/times, explained first occurrence for repeated times, and retained the offset preview. A subprocess test in America/Los_Angeles verified spring-gap rejection, invalid-date rejection and first fall-fold occurrence; all 25 unit/backend and 42 browser story tests passed.

**Proposed interpretation:** The UI relied on JavaScript normalization without checking that the parsed local fields match the input. This is an implementation omission, not evidence of a Convex scheduler problem.

**What’s uncertain:** No real speaker encountered the issue. The preview showed the shifted instant; its ability to prevent user mistakes was not tested.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> In America/Los_Angeles, 2027-03-14T02:30 normalizes to 03:30 PDT and would be accepted.

**Resolution:** Added local-field round-trip validation rejecting nonexistent dates/times, explained first occurrence for repeated times, and retained the offset preview. A subprocess test in America/Los_Angeles verified spring-gap rejection, invalid-date rejection and first fall-fold occurrence; all 25 unit/backend and 42 browser story tests passed.

**Evidence:** convex/talks.test.ts; src/localClosingTime.test.ts; docs/issue-8-smoke-results.json

## Hosted storage-error story timing

- Entry: j97dkt0e5da9d95jm4f9r5hb1s8kwmsz
- At: 2026-12-11T05:14:51.980Z
- Phase: ui
- Cause: other
- Reviewed: false
- Docs answered: did-not-look

**Task:** Preserve working Storybook/Chromatic checks while adding voting.

**First attempt:** Inherited StorageUnavailable used getByRole immediately, although AskForm resolves browser identity in a promise chain.

### Review packet

**What happened:** The predecessor PR failed two hosted interaction captures of Storage Unavailable while the local suite passed.

**Evidence:**

- https://github.com/prophen/ask-the-room/actions/runs/48718295939/job/149758166209: Failed interaction tests Questions > Storage Unavailable at both widths.
- src/Audience.stories.tsx uses getByRole(alert) immediately; src/Audience.tsx resolves getIdentity asynchronously.
- Local npm run test:a11y passed all 28 stories during issue #6.
- https://github.com/prophen/ask-the-room/actions/runs/48719422152/job/149761871034: Chromatic build 12 completed 28 stories/112 snapshots; only 38 baseline changes need review, no failed interaction tests reported.

**Proposed interpretation:** An immediate lookup can run before the asynchronous error appears. Waiting for the alert addresses that race; the CI log does not include the underlying assertion error, so this is a proposed cause.

**What’s uncertain:** Build 12 no longer reports the interaction failure after the async wait. This supports the fix but does not establish the exact original assertion failure or prove timing was the sole cause. Visual baselines still require Nikema’s review.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> PR18 Chromatic build 11 reported failed Storage Unavailable interactions at 375px and 1280px; local suite passed.

**Resolution:** Observed resolved in Chromatic build 12: async alert wait included, all 28 stories captured and no interaction failure reported. Job exit 1 now reports only unreviewed baseline changes. Timing cause remains provisional; no visual baselines accepted.

**Evidence:** https://github.com/prophen/ask-the-room/actions/runs/48719422152/job/149761871034

## Selected vote contrast

- Entry: j97b6xkx2yjjcrc43y0jpph9058kwas3
- At: 2026-12-11T05:12:10.028Z
- Phase: ui
- Cause: other
- Reviewed: false
- Docs answered: did-not-look

**Task:** Show the selected vote using the Margin blue accent.

**First attempt:** Applied blue text and border to the inherited dark action button.

### Review packet

**What happened:** The selected vote story failed the automated contrast check.

**Evidence:**

- npm run test:a11y: 27 passed, Selected failed with 2.34:1 contrast.
- src/index.css initially set only color and border-color on .vote-control .voted.

**Proposed interpretation:** The new selected style inherited the dark action background, producing insufficient text contrast. This is a CSS implementation error.

**What’s uncertain:** The automated check covers this rendered state in Chromium; it is not a full visual or assistive-technology audit.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> Storybook axe Selected failed color-contrast: #2340d6 on #15181e measured 2.34:1, below 4.5:1.

**Resolution:** Changed selected button to white text on the blue background. The Selected story passed axe in the 28-story Chromium accessibility/interaction rerun. No full assistive-technology audit performed.

**Evidence:** src/Votes.stories.tsx; npm run test:a11y: 28 passed.

## Vote button accessible name

- Entry: j973ervs4ya5ata9b481xcqhh18kxxhc
- At: 2026-12-11T05:11:08.598Z
- Phase: ui
- Cause: other
- Reviewed: false
- Docs answered: did-not-look

**Task:** Make the vote toggle accessible while showing its selected state.

**First attempt:** Changed the visible button text from Upvote to Voted while keeping an aria-label beginning Upvote.

### Review packet

**What happened:** Scoped review found that the selected vote button displayed Voted but was announced as Upvote followed by the question.

**Evidence:**

- src/Audience.tsx VoteButton before correction: aria-label Upvote: question.body; visible text selected between Voted and Upvote.
- Independent scoped agent review identified the mismatch by reading the implementation.

**Proposed interpretation:** The implementation used two different labels for the same control, which could make speech input harder to use. This is an implementation choice, not evidence of a Convex defect.

**What’s uncertain:** No speech-input user test was performed. The review establishes the label mismatch, not its measured impact on users.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> The selected button's visible word Voted was absent from its accessible name.

**Resolution:** Kept visible Upvote text stable and used aria-pressed for selected state. Selected Storybook interaction verifies the accessible name contains Upvote and aria-pressed=true; the 28-story Chromium accessibility/interaction suite passed. No speech-input audit performed.

**Evidence:** src/Votes.stories.tsx; npm run test:a11y: 28 passed.

## Audience identity across tabs

- Entry: j977yb1es4d9ntgd16wnv26k158kwfwj
- At: 2026-12-11T05:04:30.573Z
- Phase: ui
- Cause: other
- Reviewed: false
- Docs answered: did-not-look

**Task:** Keep anonymous audience identity consistent across tabs in one browser profile.

**First attempt:** Read/create localStorage identity on mount and retain it in component state.

### Review packet

**What happened:** Scoped code review found that concurrent first-open tabs could retain different generated IDs.

**Evidence:**

- src/audienceIdentity.ts read/create/write sequence had no coordination.
- src/Audience.tsx retained the initial ID in useState for every submission.
- Independent reviewer identified the interleaving; no concurrent browser reproduction was performed before the fix.

**Proposed interpretation:** Client initialization and cached identity could diverge from the final shared storage value. This is an application-level race, not an established Convex problem.

**What’s uncertain:** Frequency and actual concurrent first-open behavior have not been measured. Browser IDs are not authenticated identities.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Resolution:** Initialization uses Web Locks where supported; every submission rereads the current stored identity. A browser story verifies changed storage identity is used rather than the mount-time value. A live Chromium check opened same-context tabs concurrently and observed matching IDs, with a distinct ID in a separate context.

**Evidence:** 24 Storybook tests pass, including RefreshIdentityBeforeSubmit. scripts/smoke-audience.mjs passed twice (193 ms and 188 ms live appearance). This is not proof across all browsers or every race interleaving; browsers without Web Locks use read/create fallback.

## Speaker draft across session loss

- Entry: j97avhe5r6c1bbzb0mw7eh0f0h8kxebp
- At: 2026-12-11T04:58:25.536Z
- Phase: ui
- Cause: other
- Reviewed: false
- Docs answered: did-not-look

**Task:** Preserve the talk title when creation or authentication fails.

**First attempt:** Kept the title inside CreateTalkForm and conditionally mounted the form only for signed-in viewers.

### Review packet

**What happened:** Independent review found that losing a session while drafting a talk would discard the title.

**Evidence:**

- Initial src/Talks.tsx stored title in CreateTalkForm useState and rendered that component only in the truthy viewer branch.
- The existing failure story covered a rejected creation call, but not an authentication-state transition.

**Proposed interpretation:** The implementation preserved input after mutation rejection but missed the separate form-unmount path. This is a UI state-lifetime oversight; there is no evidence of ignored Convex instructions.

**What’s uncertain:** Found by code inspection, not a live expired-session reproduction. A browser story can check the mount/state transition but does not prove token expiry timing.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> A null viewer unmounted the form and discarded its local title state.

**Resolution:** Kept CreateTalkForm mounted and inactive while the authentication gate is shown. A passing Storybook browser interaction test hides and restores the form and confirms the title remains. All 14 story checks, lint, and frontend build passed. This validates UI state retention, not real token expiry timing.

## Chromatic CI exit status after accepted changes

- Entry: j979gxvc1j022nq073wfk4whx18kw0hf
- At: 2026-12-11T04:37:33.862Z
- Phase: tests
- Cause: tooling-or-env
- Reviewed: false
- Docs answered: yes

**Task:** Diagnose the failing chromatic job on PR #2.

**First attempt:** Configured exitZeroOnChanges=false and ran Chromatic in GitHub Actions, waiting for hosted test results.

### Review packet

**What happened:** The publishing job stayed red even though Chromatic reported the changes accepted and its UI Tests check was green.

**Evidence:**

- GitHub Actions run 48713909880, job 149743627865: build and upload succeeded; final output was '20 changes accepted' followed by exit code 1.
- PR #2 at commit 525d16a: UI Tests success, '20 visual and accessibility changes accepted as baselines'; accessibility and Storybook Publish also passed.
- Local npm run chromatic -- --ci skipped the accepted build and exited 0 before any edits.
- Chromatic configuration reference documents exitZeroOnChanges=false as exiting 1 on detected visual changes, and true as returning 0 without accepting changes.
- Before any configuration edits, npm run chromatic -- --ci --force-rebuild completed build 3 with exit 0, no changes, ten stories and forty snapshots.
- Issue #9 checked original run 48713909880: attempt 1 remains failed (525d16a).
- https://github.com/prophen/ask-the-room/actions/runs/48714776651/job/149746499146: later hosted build 4 at 803fb23 completed 10 stories/40 snapshots with no changes and exit 0; PR2 UI Tests reports 20 tests unchanged.

**Proposed interpretation:** The failed job reflects change detection in build 2 under exitZeroOnChanges=false. The accepted baseline now passes a forced rebuild without code changes. The evidence supports retrying the stale job, not suppressing future change-detection failures.

**What’s uncertain:** The original changes and acceptance event could not be reproduced against the accepted baseline. We have not established why the twenty baselines changed or who accepted them. Original run attempt 1 remains failed; the successful hosted build 4 is a later commit/run, not a retry of that exact job. Baseline acceptance alone does not establish accessibility quality.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> Build 2 completed with '20 changes accepted' but the CLI exited 1; the separate UI Tests check reported success.

**Resolution:** Observed hosted resolution in later build 4 (803fb23): GitHub Actions chromatic job passed, 10 stories/40 snapshots, no changes; UI Tests reports 20 tests unchanged. Original run 48713909880 remains failed at attempt 1, so this is later-run validation, not a retry claim. exitZeroOnChanges=false is preserved. No new baseline acceptance performed.

**Evidence:** https://www.chromatic.com/build?appId=6b1b73f36de237ade34ff4b2&number=3

**Docs consulted:**

- https://www.chromatic.com/docs/configure/

## Auth test environment configuration

- Entry: j97bqgr1axn8vkn5bm3s74sg1x8kwy0z
- At: 2026-12-11T01:58:26.954Z
- Phase: tests
- Cause: tooling-or-env
- Reviewed: false
- Docs answered: did-not-look

**Task:** Test signed-in owner permissions using the real Convex Auth components in convex-test.

**First attempt:** Registered the auth, password, and username test helpers and ran a sign-up without configuring the test issuer URL.

### Review packet

**What happened:** The local auth test stopped before it could test owner permissions because it lacked a URL the deployed backend normally supplies.

**Evidence:**

- The first full auth test failed with the missing CONVEX_CLOUD_URL error. The six existing component tests passed.
- After supplying the issuer URL, the test failed loading password-hash-wasm/rust/pkg/argon2id/argon2id_bg.wasm. The deployed auth components had already installed successfully.
- The final seven-test run passed using real auth-core session lookup, owner assignment, decision persistence, revision checks, and sign-out revocation. Password hashing is outside that final local test.
- The owner-provisioning command successfully exercised real sign-up, password sign-in, owner lookup, and sign-out revocation on the dev backend. No finding was marked reviewed. Browser form interaction and reload persistence have not been verified.

**Proposed interpretation:** A test-environment setup omission, not evidence of a deployed sign-in failure.

**What’s uncertain:** The local WASM import issue is unresolved; custom loader attempts did not fix it and were removed. This test proves review authorization with auth-core sessions, not the password hashing path. We have not established whether testing docs cover these requirements.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> The CONVEX_CLOUD_URL environment variable is not set. Convex Auth needs it to check the issuer of a token. After setting a test issuer, Node also failed to load the password-hash-wasm module: Cannot find package wbg.

**Resolution:** Configured a test-only issuer and used real auth-core sessions for local permission tests; all seven tests pass. The local WASM import problem remains unresolved, so full password sign-up is not covered by that unit test. Separately verified real sign-up, password sign-in, owner lookup, and sign-out session revocation against the dev deployment using privately supplied credentials, without logging them.

## Explicit table IDs

- Entry: j971qwvszejfcccgyktstved2d8kw7v7
- At: 2026-12-11T01:13:28.529Z
- Phase: functions
- Cause: other
- Reviewed: false
- Docs answered: partly

**Task:** Implement entry review and cause counters.

**First attempt:** Used db.patch(id, update), a familiar older calling convention, also shown in the installed component skill.

### Review packet

**What happened:** I wrote database updates without naming the table explicitly. Convex accepted the deployment, but the project’s lint check rejected three calls. Adding the table names made lint pass. No data-loss or runtime failure was observed.

**Evidence:**

- The first lint run reported: “Database patch call should include an explicit table name as the first argument.” The rule was @convex-dev/explicit-table-ids. It flagged three patch calls after deployment and frontend build had passed.
- The calls changed from db.patch(id, update) to db.patch("entries", id, update), with "causeCounts" used for counter updates. Current code is in convex/components/buildLog/entries.ts.
- After the correction, npm run lint and npx convex dev --once --typecheck-components passed. The sequence is recorded in docs/experiment.md and the original snag input in docs/entries/002-explicit-table-ids.json.
- During review-packet preparation, we checked .agents/skills/convex-create-component/references/advanced-patterns.md:94 and found await ctx.db.patch(existing._id, args), which omits the table name. This confirms that the installed skill includes that style, but not that the agent read that example before writing the original code.

**Proposed interpretation:** This was my implementation mistake against the project’s lint convention. “Other” replaces “Agent ignored docs,” because we have not shown that I read and disregarded a clear instruction about this convention. The original category overstated what the evidence proved.

**What’s uncertain:** We have not established why I chose the older calling style or whether the skill example influenced it. The example was confirmed during review preparation, not documented as consulted before the original implementation. Passing deployment does not mean the code met all project conventions.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> @convex-dev/explicit-table-ids: Database patch call should include an explicit table name as the first argument.

**Resolution:** Added explicit table names to all three patch calls. npm run lint and backend deployment with component typechecking passed.

**Suggested fix:** Align component skill examples with the current explicit-table-ids lint rules; agents should run the installed lint checks early.

**Evidence:** npm run lint rejected three patch calls after the first successful deployment and frontend build. Provisional classification; the earlier generic authoring page did not establish this calling convention.

**Docs consulted:**

- https://docs.convex.dev/components/authoring

## Component pagination guidance

- Entry: j974hx5df06mkz072swf05jcth8kxq9m
- At: 2026-12-11T01:13:27.083Z
- Phase: setup
- Cause: docs-outdated
- Reviewed: true
- Docs answered: yes

**Task:** Choose pagination for the reusable build-log component.

**First attempt:** Read the installed convex-create-component skill after the version-matched component docs.

### Review packet

**What happened:** We needed the build log to load a few entries at a time. Two instructions disagreed about whether that could work through a reusable component. We followed the installed version’s documentation, and the backend checks passed.

**Evidence:**

- The installed convex-create-component skill says: “use paginator from convex-helpers instead of built-in .paginate(), because .paginate() does not work across the component boundary.” Source: .agents/skills/convex-create-component/SKILL.md, Critical Rules.
- The Convex 1.51.2 bundled authoring docs say: “The built-in .paginate() works in components and supports reactive pagination with usePaginatedQuery from convex/react.” Source: node_modules/convex/docs/components/authoring.mdx, Pagination.
- The first-slice dev-backend check returned two distinct pages through the app’s wrapper and received a live update after a component mutation. The automated pagination test also passed. Recorded in docs/experiment.md; repeatable test in convex/buildLog.test.ts.

**Proposed interpretation:** “Outdated docs” is a reasonable provisional category for the installed skill’s pagination instruction. The version-matched documentation agreed with the behavior we tested. This finding is about that specific instruction, not the quality of all Convex documentation.

**What’s uncertain:** We have not established which release changed the behavior or whether the upstream skill has since been corrected. The live check is recorded in session notes rather than a committed raw transcript. These backend checks do not prove every browser pagination scenario works.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

### Saved owner response

Decision: clear-and-fair

Saved: 2026-12-11T02:16:23.575Z

Note: (none)

**Observed problem:**

> The skill says built-in paginate does not work across component boundaries; Convex 1.51.2 bundled docs explicitly say it works with usePaginatedQuery.

**Resolution:** Verified on the Convex 1.51.2 dev deployment: app-wrapper pagination returned distinct cursor pages, cause filtering worked, and the component-boundary unit tests passed. Used built-in paginate with usePaginatedQuery. Browser rendering remains unverified.

**Suggested fix:** Update convex-create-component pagination guidance to match the current runtime and document the one-paginated-call limit.

**Evidence:** Compare .agents/skills/convex-create-component/SKILL.md Critical Rules with node_modules/convex/docs/components/authoring.mdx Pagination in convex 1.51.2. Cause classification awaits human review.

**Docs consulted:**

- https://docs.convex.dev/components/authoring
