# Build log

Exported 2026-12-12T16:59:58.065Z. Cause classifications are provisional until reviewed by Nikema.

## Live share assets absent from release base

- Entry: j97enw6kn6t664kbjt2gdc3cyx8kz3p6
- At: 2026-12-12T16:31:41.903Z
- Phase: deploy
- Cause: other
- Reviewed: true
- Packet revision: 1
- Who hit it: agent
- Docs answered: partly

**Task:** Prepare the next frontend release without removing already published metadata and icons.

**First attempt:** Compared the current production HTML with index.html on the latest origin/main release base.

### Review packet

**What happened:** Production includes a newer asset-only publication than this release branch's base. Source inspection located the matching uncommitted files in the production-acceptance checkout.

**Evidence:**

- Fresh origin/main was ece6c7d; its index.html has no Open Graph tags and it has no public directory.
- Public production GET on December 12 returned Open Graph/Twitter tags and social-share.png/icon URLs.
- The production log's Older checkout mistaken for current app status entry records hosting deployment bfe7e903-af55-4e26-aa70-7a620b2557d7.

**Proposed interpretation:** Published assets had not yet been incorporated into the branch used for the next release, creating a regression risk. No regression has been deployed by this thread.

**What’s uncertain:** This does not establish why those changes were uncommitted, or prove social-platform preview cache behavior. Asset byte checks cannot replace a full browser acceptance run.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

### Saved owner response

Decision: clear-and-fair

Saved: 2026-12-12T16:42:30.623Z

Note: (none)

### Review history (newest first)

- 2026-12-12T16:42:30.623Z — clear-and-fair; packet revision 1; source: submitted
  Note: (none)

**Observed problem:**

> Production serves social-share metadata and icons absent from origin/main; rebuilding and uploading that base would remove them.

**Resolution:** Preserved the already-published metadata and five assets in merged PR #27. After production publication c190ba95-6c14-45ef-a74e-ceced746107f, browser fetch hashes for all five assets match their pre-release hashes. The served new JavaScript uses the production backend URL. No social-platform cache behavior is claimed.

**Evidence:** docs/issue-12-release.md; docs/issue-12-production-results.json; approved production execution and browser checks on December 12, 2026.

**Docs consulted:**

- docs/issue-11-production.md

## Release documentation retained pre-production status

- Entry: j97cvcqz5p0kfp7j4j77fyrpns8kz19w
- At: 2026-12-12T16:31:38.985Z
- Phase: deploy
- Cause: other
- Reviewed: true
- Packet revision: 1
- Who hit it: agent
- Docs answered: yes

**Task:** Prepare accurate visitor and setup documentation for the released demo.

**First attempt:** Read the README and release runbook alongside the completed production acceptance record.

### Review packet

**What happened:** Current release status was appended to the documentation without updating earlier present-tense summaries. The reuse guide also still tells readers to verify the production export against dev.

**Evidence:**

- README.md Current milestone and Next sections describe production as unpublished/future.
- docs/issue-11-acceptance.md records completed API checks and user-reported browser and phone checks.
- package.json log:export reads .env.production.example; docs/build-log-reuse.md still supplies .env.local to the verifier.

**Proposed interpretation:** The release documentation accumulated historical updates but retained stale entry-point instructions. This is a documentation maintenance error, not evidence of a Convex defect.

**What’s uncertain:** The production acceptance evidence is inherited and has not been repeated here. Corrected documentation does not establish new browser, accessibility, load or security results.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

### Saved owner response

Decision: clear-and-fair

Saved: 2026-12-12T16:43:32.570Z

Note: (none)

### Review history (newest first)

- 2026-12-12T16:43:32.570Z — clear-and-fair; packet revision 1; source: submitted
  Note: (none)

**Observed problem:**

> README says the frontend has not been published and production hosting remains next; the issue-11 runbook opening also says acceptance is pending, while its final section and issue-11-acceptance.md record completion.

**Resolution:** Corrected README, reuse export verification and historical runbook entry points. Relative README links and public production/repository URLs were checked. Deployed merged source 9d2fa3a to beaming-pika-848; the production browser renders the new homepage and resolves SAMPLE through its join link. Full auth/phone acceptance remains inherited from issue #11, not repeated by this documentation correction.

**Evidence:** docs/issue-12-release.md; docs/issue-12-production-results.json; approved production execution and browser checks on December 12, 2026.

**Docs consulted:**

- README.md
- docs/issue-11-production.md
- docs/issue-11-acceptance.md
- docs/build-log-reuse.md

## Older checkout mistaken for current app status

- Entry: j975592y10p5f6fymewp2p4x818kzp59
- At: 2026-12-12T16:01:13.658Z
- Phase: deploy
- Cause: other
- Reviewed: true
- Packet revision: 1
- Who hit it: agent
- Docs answered: partly

**Task:** Publish the selected social share image and metadata to the existing production site.

**First attempt:** Read the current thread checkout to answer whether the Q&A app was complete, without checking other worktrees or the production release.

### Review packet

**What happened:** The agent described the app as unfinished because this thread was working in an older checkout. Deployment preparation revealed the newer production checkout.

**Evidence:**

- git worktree list: thread checkout chore/chromatic-accessibility at 803fb23; production acceptance checkout at 49f5564.
- Production checkout README documents the completed release at beaming-pika-848.convex.site and user-reported acceptance.
- GET https://beaming-pika-848.convex.site/ returned the existing app HTML before deployment.
- Production buildLog:list returned no queued explain-more responses before this entry was added.

**Proposed interpretation:** The agent treated the local branch as the authoritative project state. This is a context-checking mistake, not evidence of a Convex product or documentation defect.

**What’s uncertain:** This session has not repeated the production checkout's full Q&A acceptance tests. No older frontend or backend was deployed during this attempt.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

### Saved owner response

Decision: clear-and-fair

Saved: 2026-12-12T16:44:26.832Z

Note: (none)

### Review history (newest first)

- 2026-12-12T16:44:26.832Z — clear-and-fair; packet revision 1; source: submitted
  Note: (none)

**Observed problem:**

> Told Nikema the audience and speaker flows were unimplemented based on the older chore/chromatic-accessibility checkout. The production acceptance checkout contains the completed flows and an existing production release.

**Resolution:** Published only frontend assets from the production acceptance checkout using static-hosting upload --build --prod --spa. Deployment bfe7e903-af55-4e26-aa70-7a620b2557d7 completed. Live GET checks for / and /build-log returned the new metadata; social-share.png, favicon.svg, favicon.ico and apple-touch-icon.png matched local bytes. Existing app JS index-8KwOCivg.js and CSS index-BslAeSQa.css remained unchanged. No backend code deployment was performed. Social-platform preview caches and full Q&A acceptance were not retested.

**Docs consulted:**

- README.md
- docs/experiment.md
- node_modules/@convex-dev/static-hosting/README.md

## Production smoke expected development error text

- Entry: j97cfsqvcrx8thdam658mvka3d8kzq61
- At: 2026-12-12T15:14:06.104Z
- Phase: tests
- Cause: other
- Reviewed: true
- Packet revision: 2
- Who hit it: agent
- Docs answered: yes

**Task:** Verify production rejects non-owner review writes.

**First attempt:** Asserted the rejected mutation message matched Only the owner, as in development.

### Review packet

**What happened:** Production rejected the non-owner write, but the test failed because it expected the detailed development error message. A later closed-intake check had the same message-matching assumption.

**Evidence:**

- The observed assertion expected /Only the owner/ but received Error: [Request ID: 118ebcdb05b82ede] Server Error.
- node_modules/convex/docs/functions/error-handling/error-handling.mdx, Differences in error reporting between dev and prod: server errors are redacted; application errors retain custom data.
- docs/issue-11-production-acceptance-results.json: positive owner write succeeded; unauthorized writes left the valid synthetic record unchanged.

**Proposed interpretation:** The driver used error-message text as a production authorization assertion. The revised driver checks rejection, record integrity and a successful authorized counterpart instead.

**What’s uncertain:** A rejected request alone does not identify its cause. The combined positive and negative checks establish the scoped tested behavior, not an exhaustive security audit.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

### Saved owner response

Decision: clear-and-fair

Saved: 2026-12-12T16:45:07.062Z

Note: (none)

### Review history (newest first)

- 2026-12-12T16:45:07.062Z — clear-and-fair; packet revision 2; source: submitted
  Note: (none)

**Observed problem:**

> Production rejected the request with Server Error; the regex assertion failed.

**Resolution:** Removed development-message regex assumptions from production checks. Live run passed unauthorized rejection with unchanged synthetic record, successful owner write, closed-intake rejection and all Q&A checks. The separate public-access smoke also uses rejection without dev-only text.

**Docs consulted:**

- node_modules/convex/docs/production/multiple-deployments.mdx

## Production acceptance driver lacked failure-stage diagnostics

- Entry: j977x3fxw7nt0ve4qbwva3420s8ky4fp
- At: 2026-12-12T15:14:04.878Z
- Phase: tests
- Cause: other
- Reviewed: true
- Packet revision: 1
- Who hit it: agent
- Docs answered: did-not-look

**Task:** Verify production Q&A and ownership boundaries.

**First attempt:** Ran a new credential-redacting API acceptance driver.

### Review packet

**What happened:** The first API driver run stopped with only a redacted generic error.

**Evidence:**

- scripts/production-acceptance.mjs catch handler omitted the current phase.
- Production public query still returned 29 entries and no synthetic authorization fixture.

**Proposed interpretation:** The driver did not expose enough non-secret diagnostic context to locate its failed check.

**What’s uncertain:** The underlying failed step is not yet identified; this does not establish an application defect.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

### Saved owner response

Decision: clear-and-fair

Saved: 2026-12-12T16:46:26.405Z

Note: (none)

### Review history (newest first)

- 2026-12-12T16:46:26.405Z — clear-and-fair; packet revision 1; source: submitted
  Note: (none)

**Observed problem:**

> Driver exited with a generic failure and did not identify the step. Public inspection found no synthetic log fixture.

**Resolution:** Added non-secret phase/error-kind diagnostics. They located the rejection assertion mismatch; corrected checks passed in the live production run. Intermediate runs left four partial talk fixtures; their state and cleanup are recorded separately. No credentials or tokens were printed.

## Synthetic production authorization fixture — not a finding

- Entry: j97byeagdzmsrb69zebgbjys5s8ky2g2
- At: 2026-12-12T15:13:42.222Z
- Phase: tests
- Cause: other
- Reviewed: false
- Packet revision: 0
- Who hit it: agent
- Docs answered: did-not-look

**Task:** Test production owner-only review writes without reviewing a real finding.

**First attempt:** Created this explicitly labeled test record during authorized production acceptance.

### Review packet

**What happened:** This record is a synthetic authorization fixture, not a build snag.

**Evidence:**

- scripts/production-acceptance.mjs

**Proposed interpretation:** No failure or cause classification is inferred from this fixture.

**What’s uncertain:** A passing API test does not prove browser or physical-device behavior.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

### Saved owner response

Decision: unresolved

Saved: 2026-12-12T15:13:43.285Z

Note: Synthetic owner-write acceptance check. This is not review of a real finding.

### Review history (newest first)

- 2026-12-12T15:13:43.285Z — unresolved; packet revision 0; source: submitted
  Note: Synthetic owner-write acceptance check. This is not review of a real finding.

**Resolution:** Synthetic test data, not an error or evidence of a product defect. Retained to preserve test history.

## Stale partial-build landing-page copy

- Entry: j972thwewap7zbrymcs63s35718ky0tz
- At: 2026-12-12T06:13:36.095Z
- Phase: ui
- Cause: other
- Reviewed: true
- Packet revision: 1
- Who hit it: me
- Docs answered: yes

**Task:** Describe the implemented Q&A demo accurately on its production landing page.

**First attempt:** Published the existing landing page unchanged with the first production build.

### Review packet

**What happened:** Nikema reported the landing page said only part of the app was working. Source inspection confirmed the old milestone sentence.

**Evidence:**

- src/App.tsx Home introduction: It is being built on Convex with a coding agent, and only part of it works so far.
- The same Home view already offers Join a talk and Start a talk.

**Proposed interpretation:** The introductory copy was retained from an earlier development milestone.

**What’s uncertain:** This wording correction does not establish successful production auth or Q&A acceptance; those checks remain pending.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

### Saved owner response

Decision: clear-and-fair

Saved: 2026-12-12T16:47:19.140Z

Note: (none)

### Review history (newest first)

- 2026-12-12T16:47:19.140Z — clear-and-fair; packet revision 1; source: submitted
  Note: (none)

**Observed problem:**

> Landing page says only part of it works so far, despite the Q&A features being implemented.

**Resolution:** Replaced the obsolete milestone sentence with joining/starting instructions and changed Works now to build provenance. App build and Home accessibility/interaction check passed. Published frontend 1e0025a as hosting deployment 2b84df70-9e54-4c60-a80c-4d5f6ffe37a7; the production browser confirmed the new introduction and absence of both old phrases. Production auth and full Q&A acceptance remain pending.

**Docs consulted:**

- docs/issue-9-acceptance.md
- docs/issue-11-production.md

## First production static upload TLS failure

- Entry: j97bcpgsvq44rjawyn1rw4pqx58kzhwc
- At: 2026-12-12T05:09:28.565Z
- Phase: deploy
- Cause: tooling-or-env
- Reviewed: true
- Packet revision: 1
- Who hit it: agent
- Docs answered: partly

**Task:** Publish the approved production frontend after backend deployment.

**First attempt:** The hosting deploy command uploaded three generated frontend files.

### Review packet

**What happened:** Backend deployment succeeded, but the static upload failed before publication.

**Evidence:**

- Backend CLI confirmed beaming-pika-848 deployed.
- Upload 30a789b5-838c-44b1-ad6b-17dfd2fc971a exited 1 with a TLS bad record MAC error after two file uploads.

**Proposed interpretation:** The reported failure occurred in the upload transport. Its underlying network or TLS cause is unknown.

**What’s uncertain:** No diagnosis establishes which peer or network layer caused the failure. Cleanup was reported by the CLI, not independently audited.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

### Saved owner response

Decision: clear-and-fair

Saved: 2026-12-12T16:48:05.274Z

Note: (none)

### Review history (newest first)

- 2026-12-12T16:48:05.274Z — clear-and-fair; packet revision 1; source: submitted
  Note: (none)

**Observed problem:**

> fetch failed: ERR_SSL_SSL/TLS_ALERT_BAD_RECORD_MAC; uploader reported removing two files from the failed upload.

**Resolution:** Retried only the approved frontend upload via npm run hosting:prod. Upload c8cc3617-93f8-4435-ad98-0ed5f29b63f7 published successfully; browser checks confirmed production routes, assets and the correct backend URL. The original TLS root cause remains unknown.

**Docs consulted:**

- node_modules/@convex-dev/static-hosting/README.md

## Production CLI requires an interactive terminal

- Entry: j97agbqh00enwg7r1h1642nsyh8kymdx
- At: 2026-12-12T05:09:26.943Z
- Phase: deploy
- Cause: tooling-or-env
- Reviewed: false
- Packet revision: 1
- Who hit it: agent
- Docs answered: partly

**Task:** Execute the approved first production deployment.

**First attempt:** Ran npm run deploy -- --spa with plain pipes after explicit approval.

### Review packet

**What happened:** The deployment command exited before pushing backend code because its production confirmation could not read input.

**Evidence:**

- CLI named beaming-pika-848 and exited 1 at its production confirmation prompt.

**Proposed interpretation:** The terminal mode prevented the CLI from receiving the already-authorized confirmation.

**What’s uncertain:** No production code change was reported before this exit; the retry has not yet completed.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> Cannot prompt for input in non-interactive terminals.

**Resolution:** Reran the same approved deployment in a PTY and answered its production confirmation. The backend deployed successfully to beaming-pika-848. No additional user approval was needed for the same action.

**Docs consulted:**

- node_modules/@convex-dev/static-hosting/README.md

## Owner provisioning target consistency

- Entry: j972sxp6xssqznzn76cvxrnt9d8kyyz1
- At: 2026-12-12T04:57:40.685Z
- Phase: deploy
- Cause: other
- Reviewed: false
- Packet revision: 1
- Who hit it: agent
- Docs answered: partly

**Task:** Prepare deliberate production owner provisioning.

**First attempt:** Inspected the existing provisioning script for production use.

### Review packet

**What happened:** Code inspection found two independently selected targets in the owner provisioning script.

**Evidence:**

- scripts/provision-owner.mjs constructed its HTTP client from VITE_CONVEX_URL and invoked convex run without a deployment selector.

**Proposed interpretation:** A mismatched local environment could create an account in one deployment and attempt a role grant in another.

**What’s uncertain:** No mismatched write or unauthorized owner grant was observed. This is a preparation-time code finding.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> HTTP signup uses VITE_CONVEX_URL while users:setOwner uses the CLI default deployment; the script does not check they match.

**Resolution:** Provisioning now requires a known explicit deployment, matches the HTTP URL to it, rejects a deploy-key override, and passes that deployment to the internal role mutation. Four unsafe configurations were rejected before credential reads or network access. Live successful production provisioning remains pending approval and owner credentials.

**Docs consulted:**

- node_modules/convex/docs/production/environment-variables.mdx

## Reuse smoke pagination completion assumption

- Entry: j978v0ceqpj6gyhp6qj603yqjs8kyyke
- At: 2026-12-12T04:41:11.951Z
- Phase: tests
- Cause: other
- Reviewed: false
- Packet revision: 1
- Who hit it: agent
- Docs answered: partly

**Task:** Verify pagination in the real local second host.

**First attempt:** Assumed the second one-item page of two records must have isDone=true.

### Review packet

**What happened:** The first real pagination check failed on the smoke driver’s completion assumption.

**Evidence:**

- node examples/build-log-host/smoke.mjs failed at assert.equal(second.isDone, true): false !== true.
- Two synthetic records had been added to the fresh local component.

**Proposed interpretation:** The driver inferred completion from the number of records instead of following the returned pagination contract.

**What’s uncertain:** The response alone does not establish why this backend needs a further page or how often it occurs.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> The real backend returned isDone=false on that page; the smoke assertion failed.

**Resolution:** Changed the smoke driver to follow continueCursor until isDone for entries and history. On a fresh local backend, it returned exactly two unique entries and all four initial history events; the complete smoke passed.

**Evidence:** docs/issue-10-reuse-results.json; docs/issue-10-evidence.md; scripts/verify-build-log-export.mjs. No real finding approved.

**Docs consulted:**

- node_modules/convex/docs/components/using.mdx

## Component ID exception missing from expert skill

- Entry: j970jm8z07bj91w1vnjc1z3n2d8kywqd
- At: 2026-12-12T04:41:09.552Z
- Phase: setup
- Cause: docs-unclear
- Reviewed: false
- Packet revision: 1
- Who hit it: agent
- Docs answered: partly

**Task:** Document the current component ID boundary for reuse.

**First attempt:** Read convex-expert rules and the installed component authoring guide before writing the second host.

### Review packet

**What happened:** The general skill rule omits an exception that the installed component guide explicitly requires.

**Evidence:**

- .agents/skills/convex-expert/SKILL.md: v.id(tableName) for IDs, never v.string().
- node_modules/convex/docs/components/authoring.mdx, Id types and validation: component IDs become strings; v.id cannot represent another component table.

**Proposed interpretation:** The skill rule needs a component-boundary exception. The version-matched guide takes precedence here.

**What’s uncertain:** This is a comparison of the installed instructions, not proof of an upstream defect or that it caused earlier implementation mistakes.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> Expert skill says v.id(tableName) for IDs, never v.string(); authoring docs require string IDs across component boundaries.

**Resolution:** Followed installed authoring docs: string IDs in host validators, typed IDs inside component storage. The copied component generated fresh APIs, passed component typechecking and the real local host smoke. Documented the exception in docs/build-log-reuse.md; installed skill source remains unchanged.

**Evidence:** docs/issue-10-reuse-results.json; docs/issue-10-evidence.md; scripts/verify-build-log-export.mjs. No real finding approved.

**Docs consulted:**

- node_modules/convex/docs/components/authoring.mdx

## Reuse smoke CLI null output

- Entry: j97a4aakf6v24pfdpnvbxncswx8kyrze
- At: 2026-12-12T04:41:07.542Z
- Phase: tests
- Cause: other
- Reviewed: false
- Packet revision: 1
- Who hit it: agent
- Docs answered: partly

**Task:** Exercise the copied component through the local host wrapper.

**First attempt:** Parsed every successful convex run stdout as JSON, including a mutation returning null.

### Review packet

**What happened:** The smoke driver stopped after owner provisioning because it tried to JSON-parse empty CLI output.

**Evidence:**

- Initial node examples/build-log-host/smoke.mjs: anonymous/non-owner add rejection passed, then JSON.parse failed at log:provision.
- The execFileSync command succeeded; its captured stdout was empty.

**Proposed interpretation:** The test driver assumed that every CLI success prints a JSON value. This is a driver assumption failure, not an observed component failure.

**What’s uncertain:** Only this null-returning command was observed; no general CLI output contract is inferred.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> SyntaxError: Unexpected end of JSON input after log:provision returned successfully with empty stdout.

**Resolution:** Handled empty successful CLI stdout as null. The real local second-host smoke completed all checks, including the provisioning and null-returning review/correction/resolution mutations.

**Evidence:** docs/issue-10-reuse-results.json; docs/issue-10-evidence.md; scripts/verify-build-log-export.mjs. No real finding approved.

**Docs consulted:**

- node_modules/convex/docs/components/authoring.mdx

## MCP deployment selection in a prepared worktree

- Entry: j970w716a0je4vt77g2wfextcn8kzbn1
- At: 2026-12-12T04:36:46.242Z
- Phase: setup
- Cause: tooling-or-env
- Reviewed: false
- Packet revision: 1
- Who hit it: agent
- Docs answered: yes

**Task:** Verify the configured Convex MCP tools on the issue-10 worktree.

**First attempt:** Called mcp__convex status with the prepared worktree projectDir before configuring its ignored environment file.

### Review packet

**What happened:** The MCP status tool executed but could not select a deployment for this fresh worktree.

**Evidence:**

- Initial mcp__convex status returned the missing CONVEX_DEPLOYMENT error.
- The worktree had no .env.local file.

**Proposed interpretation:** The missing worktree configuration explains this selection failure; it does not show that the MCP server is unavailable.

**What’s uncertain:** Other MCP calls have not yet been exercised. No production access is being tested.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> No CONVEX_DEPLOYMENT set, run `npx convex dev` to configure a Convex project

**Resolution:** Configured this worktree with the known development deployment. MCP status then selected posh-toucan-669; run successfully read buildLog:list and buildLog:counts, and functionSpec returned metadata. Production tools were not exercised.

**Evidence:** docs/issue-10-reuse-results.json; docs/issue-10-evidence.md; scripts/verify-build-log-export.mjs. No real finding approved.

**Docs consulted:**

- .agents/skills/convex-deploy-guard/SKILL.md

## VoiceOver submission confirmation

- Entry: j97bpxngv5ae58paf85rj787fd8kyy8q
- At: 2026-12-12T04:09:11.942Z
- Phase: ui
- Cause: other
- Reviewed: false
- Packet revision: 2
- Who hit it: me
- Docs answered: partly

**Task:** Finish physical iPhone Safari VoiceOver acceptance.

**First attempt:** Nikema entered a question using VoiceOver and activated Ask question.

### Review packet

**What happened:** The successful submission was visible but its confirmation was not heard during the VoiceOver test.

**Evidence:**

- Nikema reported the question appeared on the Mac but Question sent was not spoken.
- AskForm calls input.focus() when the request settles, at the same time as updating the status message.
- SubmissionDoesNotStealFocus failed before the fix: Continue reading was expected to retain focus, but the textarea received focus when submission completed.
- Removed forced textarea focus on request completion and explicitly declared the persistent status region polite and atomic. Nikema confirmed Question sent was spoken after refreshing Safari, then confirmed question-specific upvote labels and voted/unvoted state with VoiceOver.

**Proposed interpretation:** Forced focus may compete with the polite announcement. The current status role already implies a polite live region; explicit attributes and preserving focus are a compatibility change, not proof of a missing role.

**What’s uncertain:** The physical results are user-reported. The test reproduced focus theft, but cannot prove it was the sole reason VoiceOver omitted the original confirmation. Exact device and browser versions were not collected.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> The question appeared on the Mac, but Nikema did not hear Question sent.

**Resolution:** Removed forced textarea focus on request completion and explicitly declared the persistent status region polite and atomic. Nikema confirmed Question sent was spoken after refreshing Safari, then confirmed question-specific upvote labels and voted/unvoted state with VoiceOver.

**Docs consulted:**

- https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA22.html

## Question submission feedback after intake closes

- Entry: j978qe03mn0zqk8yfbv7drnx5d8kyck8
- At: 2026-12-12T03:55:09.493Z
- Phase: ui
- Cause: other
- Reviewed: false
- Packet revision: 2
- Who hit it: me
- Docs answered: did-not-look

**Task:** Run physical iPhone Comet acceptance checks.

**First attempt:** After successfully asking a question, close intake on the Mac and try another question on the phone.

### Review packet

**What happened:** During the phone check, the interface misleadingly showed a sent message while questions were closed.

**Evidence:**

- Nikema reported this during the physical iPhone Comet check; voting while closed and reopening worked.
- src/Audience.tsx only clears success feedback when a valid submission starts, not when editing a new draft or closing intake.
- SuccessDoesNotDescribeNextDraft failed before the fix because Question sent remained after closure; it passes after the fix, including blocked keyboard submission, preserved draft, reopening, and editing the next draft.
- Cleared stale success feedback on edits and intake transitions, and placed explicit closed/draft-not-sent feedback below the submit button. Nikema confirmed the corrected message on iPhone Comet. The regression test reproduces the original stale success and passes after the fix.

**Proposed interpretation:** Stale feedback from the previous successful submission can be mistaken for confirmation of the current draft.

**What’s uncertain:** The original exact phone interaction was not directly observed. The corrected closed-state message was verified by Nikema; no closed-intake backend acceptance is claimed.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> Nikema reported that the interface said the question was sent although no new question appeared. AskForm retains its previous success feedback when the draft changes or intake closes.

**Resolution:** Cleared stale success feedback on edits and intake transitions, and placed explicit closed/draft-not-sent feedback below the submit button. Nikema confirmed the corrected message on iPhone Comet. The regression test reproduces the original stale success and passes after the fix.

## Review history component ID boundary

- Entry: j974kvt6d1w2yw01pwtsec30rd8kwgvv
- At: 2026-12-11T15:03:49.722Z
- Phase: schema
- Cause: other
- Reviewed: false
- Packet revision: 1
- Who hit it: agent
- Docs answered: partly

**Task:** Expose paginated review history through the host app.

**First attempt:** Reused a return validator with a component-local v.id(entries) field in the host query.

### Review packet

**What happened:** The first history wrapper failed TypeScript validation because its component ID was typed as a host-local ID.

**Evidence:**

- npx convex codegen: TS2322 at convex/buildLog.ts history handler; entryId string not assignable to Id<entries>.
- Existing entryValidator already exposes component document IDs as strings.

**Proposed interpretation:** The shared storage/public validator carried a component-local ID type across the app boundary.

**What’s uncertain:** This was a development typecheck failure, not an observed user-facing data failure. No claim is made that the installed docs caused the mistake.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> Typecheck rejected entryId: string from the component API as incompatible with Id<entries> in the host return type.

**Resolution:** Kept table IDs typed within the component and used strings in the component return validator. Development deployment and component typecheck now pass.

**Evidence:** 27 backend/unit tests and 52 Storybook interaction/accessibility tests passed, as did lint, app and Storybook builds and dev deployment with component typecheck. Scoped review found no blockers. Live recovery assertions: docs/review-history/recovery-validation.json. Other previously overwritten responses cannot be reconstructed without evidence.

**Docs consulted:**

- node_modules/convex/docs/what-to-use-when.md
- node_modules/convex/docs/database/schemas.mdx
- node_modules/convex/docs/functions/mutation-functions.mdx

## Review responses overwrote earlier requests

- Entry: j971xmcpysxpa31sr336tpgb658kx61g
- At: 2026-12-11T15:01:34.912Z
- Phase: ui
- Cause: other
- Reviewed: false
- Packet revision: 1
- Who hit it: me
- Docs answered: did-not-look

**Task:** Keep the path from explanation request to final review visible.

**First attempt:** The app stored only one reviewResponse per finding and replaced it on every response.

### Review packet

**What happened:** Nikema asked why her explanation request disappeared after she approved the account.

**Evidence:**

- Public dev query captured explain-more at 1797000270408 on revision 1 of j9702acbkhahqwmh1ye0rjxakh8kxyzr, note: Is this fixed now for future builds?
- Subsequent public query returned only clear-and-fair at 1797000600578 with an empty note.
- entries.respond patched the single reviewResponse field; schema had no review history table.

**Proposed interpretation:** The initial data model represented current status only, omitting the review conversation that matters to this experiment.

**What’s uncertain:** Only the specific earlier response captured in this conversation can be recovered confidently. Other overwritten responses may be unrecoverable; no history should be invented.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> After Nikema chose clear-and-fair, the prior explain-more response and its note were no longer in the entry.

**Resolution:** Added append-only response history, preserved existing saved responses, and recovered the one captured earlier request with explicit provenance. Current approval remains unchanged.

**Evidence:** 27 backend/unit tests and 52 Storybook interaction/accessibility tests passed, as did lint, app and Storybook builds and dev deployment with component typecheck. Scoped review found no blockers. Live recovery assertions: docs/review-history/recovery-validation.json. Other previously overwritten responses cannot be reconstructed without evidence.

## Repeated nested closed-state story layout

- Entry: j9702acbkhahqwmh1ye0rjxakh8kxyzr
- At: 2026-12-11T14:19:53.191Z
- Phase: ui
- Cause: other
- Reviewed: true
- Packet revision: 1
- Who hit it: agent
- Docs answered: partly

**Task:** Correct the two closed-state snapshots denied by Nikema on Chromatic build 13.

**First attempt:** Closed stories added their own row/record/margin inside a decorator that already supplied a row/record/margin. The previous speaker follow-up changed the margin label but left the nested structure.

### Review packet

**What happened:** Nikema denied two build 13 closed-state snapshots showing the same nested page layout defect.

**Evidence:**

- User-provided IMG_2139.png: Questions Closed at 1280px; IMG_2140.png: Speaker Closed And Reopened at 1280px.
- src/Audience.stories.tsx Closed and src/Speaker.stories.tsx Intake each insert a row inside the decorator record.
- origin/feat/issue-6-audience-votes has closed-story fixes cdcfd77 and bd3f063 absent from this branch.
- Prior local run passed 36 stories; it did not assert page layout nesting.

**Proposed interpretation:** Duplicate page-layout ownership in the story fixtures causes the inset margin and squeezed controls. The stale stacked branch retained the prior audience defect, and the new speaker fixture repeated it.

**What’s uncertain:** These observations establish the fixture defect, not a defect in the live TalkPage. The existing tests were insufficient to catch this visual layout problem.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

### Saved owner response

Decision: clear-and-fair

Saved: 2026-12-11T14:50:00.578Z

Note: (none)

### Review history (newest first)

- 2026-12-11T14:50:00.578Z — clear-and-fair; packet revision 1; source: existing-response
  Note: (none)
- 2026-12-11T14:44:30.408Z — explain-more; packet revision 1; source: recovered
  Note: Is this fixed now for future builds?
  Recovery evidence: The public development query captured this exact response in the issue #9 conversation on December 11, 2026, before a later query showed clear-and-fair at 1797000600578. Recovered from that recorded query, not an original retained history event.

**Observed problem:**

> Both desktop snapshots show a narrow inner record and detached dark margin block. Automated accessibility and interaction tests passed without detecting this layout defect.

**Resolution:** Merged predecessor audience fix; speaker closed story now owns its single page row instead of nesting it inside the decorator. Added global Storybook afterEach assertion rejecting .record .row. All 36 story tests, lint and build pass. Both closed stories rendered at 375 and 1280px: exactly one row, no nested rows or horizontal overflow; inspected desktop captures confirm one continuous margin. Hosted rerun and Nikema visual acceptance still pending.

**Evidence:** src/Speaker.stories.tsx; src/Audience.stories.tsx; .storybook/preview.ts; local Playwright geometry checks at 375/1280px on December 11, 2026.

**Docs consulted:**

- design/README.md

## Share story depends on build hostname

- Entry: j97413qgkha3qhyzdtb4vgysws8kxm83
- At: 2026-12-11T14:06:22.857Z
- Phase: tests
- Cause: other
- Reviewed: false
- Packet revision: 1
- Who hit it: agent
- Docs answered: did-not-look

**Task:** Investigate PR19 failing Chromatic check and make its sharing fixture deterministic.

**First attempt:** The Share story rendered ShareTalk without a fixed origin; the URL input and clipboard payload used window.location.origin.

### Review packet

**What happened:** PR19 has no unresolved review threads. Its Chromatic job completed tests but requires review of Share at both widths. The story renders a URL containing the host serving that build.

**Evidence:**

- Build22 CI log: 56/56, 2 changes need review, Create > Share at1280px and375px, exit1.
- src/Talks.tsx ShareTalk constructs the visible URL and clipboard text from window.location.origin; src/Talks.stories.tsx provides only code ABC234.
- Published Storybook hosts differ: build20 uses 6b1b73f36de237ade34ff4b2-mjpsreggwp.chromatic.com; build22 uses 6b1b73f36de237ade34ff4b2-qesofchhch.chromatic.com.

**Proposed interpretation:** The story's displayed URL varies with its host, which can create irrelevant visual differences. A fixed synthetic origin makes the fixture deterministic without changing normal app links.

**What’s uncertain:** The CI log does not expose screenshot pixels. The hostname dependency is established by code, but it is not proven to be the only difference in the two pending snapshots. Human visual acceptance remains required.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> Build22 completed all 56 captures but exited1 for Create/Share changes at 1280px and375px. Published build URLs contain different hostnames.

**Resolution:** ShareTalk accepts an optional origin, defaulting to window.location.origin. The Share story supplies https://ask-the-room.example and verifies both displayed URL and clipboard payload. All28 Chromium stories, lint/typecheck, app build and static Storybook build passed. Hosted review remains pending; this does not establish every snapshot difference or visual acceptance.

**Evidence:** src/Talks.tsx; src/Talks.stories.tsx; npm run test:a11y, npm run lint, npm run build, npm run build-storybook.

## Closed audience story layout

- Entry: j973anjm8kzeef1fjd6r75a7018kw8ap
- At: 2026-12-11T06:38:05.600Z
- Phase: ui
- Cause: other
- Reviewed: false
- Packet revision: 1
- Who hit it: me
- Docs answered: did-not-look

**Task:** Review the closed audience state in Chromatic.

**First attempt:** Rendered a Closed story with its own row, record and margin inside the shared story decorator's row, record and margin.

### Review packet

**What happened:** Nikema denied the closed audience story. Its form was compressed into a nested column with a separate dark Questions closed block beside it and another large dark margin outside.

**Evidence:**

- User-provided IMG_2138.png shows Questions:Closed, build 12, 1280px.
- src/Audience.stories.tsx: the shared decorator creates row/record/margin; Closed creates another row/record/margin inside that record.
- PR19 UI Tests reports one visual and accessibility change denied.

**Proposed interpretation:** The story duplicated the page layout. The nested grid narrowed the form and duplicated the margin. The inspected production audience wrapper is not part of this story composition.

**What’s uncertain:** The user stated the denial without describing every concern. Fixing the demonstrated nesting does not establish their visual acceptance or validate all production layouts.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> Nikema denied Questions:Closed at 1280px in Chromatic build 12. The screenshot shows a squeezed form and a second dark margin inside the record.

**Resolution:** Removed the nested Closed row. The shared decorator now applies closed styling and status text when open=false. Headless Chromium at 1280px and 375px confirmed one row, one margin, no nested row, disabled submit, and no overflow; textarea widths were 716px and 335px. 28 story tests, lint and static Storybook build passed. Human visual approval remains outstanding; denial was not changed.

**Evidence:** src/Audience.stories.tsx; Chromium layout checks at 1280/375; npm run test:a11y, npm run lint, npm run build-storybook.

## Home mobile snapshot instability

- Entry: j972pzs78at0nehzv0xt22j9tx8kw5t6
- At: 2026-12-11T06:17:44.894Z
- Phase: tests
- Cause: other
- Reviewed: false
- Packet revision: 0
- Who hit it: agent
- Docs answered: partly

**Task:** Investigate Chromatic’s unstable-test warning on PR18.

**First attempt:** The previous check summary relied on CI logs, which reported successful interactions and baseline changes but did not identify the unstable capture.

### Review packet

**What happened:** Build 17 auto-ignored Home/Default at 375px as unstable. This is separate from the fixed storage-error interaction and Closed-story nesting.

**Evidence:**

- https://www.chromatic.com/test?appId=6b1b73f36de237ade34ff4b2&id=6b1b93c2307019443d2d7411: unstable, 375px, auto-ignored.
- Build17 linked Playwright trace: first screenshot clip height 1195 at 1.4s; final measurement height 1194 at 1.9s.
- Local static Home story at 375px after document.fonts.ready: three reloads each returned body/shell height 1194.0625 and scrollHeight 1194.
- Storybook loads Public Sans and Source Serif 4 from Google Fonts. The hosted trace shows a font request and later stylesheet request; timing alone does not establish causation.

**Proposed interpretation:** The capture dimensions differ by one pixel. Fractional layout rounding or resource timing are possible explanations, not established causes. The prior claim that only baseline review remained was incomplete.

**What’s uncertain:** No repeated local variation was observed. Exact differing pixels and the cause of the hosted change have not been established. Do not treat the warning as fixed.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Resolution:** Unresolved: no speculative CSS change or baseline acceptance. Recheck next hosted build.

**Docs consulted:**

- https://www.chromatic.com/docs/unstable-tests/

## Closed audience story layout

- Entry: j97fhyj0n25xramcwm48hc33eh8kwrqg
- At: 2026-12-11T06:16:14.998Z
- Phase: ui
- Cause: other
- Reviewed: false
- Packet revision: 1
- Who hit it: agent
- Docs answered: did-not-look

**Task:** Show the closed audience state accurately in Storybook.

**First attempt:** Rendered a row/record/margin layout inside the shared decorator that already provided that layout.

### Review packet

**What happened:** Nikema’s Chromatic screenshot showed a squeezed ask form and two dark margins in Questions/Closed at 1280px.

**Evidence:**

- User-provided screenshot of Chromatic build 17, Questions/Closed, 1280px.
- src/Audience.stories.tsx meta decorator renders row, record and margin; Closed.render nests another row, record and margin inside it.

**Proposed interpretation:** The fixture duplicated the page layout. This is a Storybook composition error; the real TalkPage uses one layout.

**What’s uncertain:** The separate Home/Default instability is still being investigated and is not established as related.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Resolution:** The shared decorator now owns the single row and margin and derives its closed styling from open=false. Closed uses the normal AskForm instead of nesting a page layout. A story asserts one row, one margin and disabled submission. All 24 Storybook tests, lint and static build pass; desktop visual inspection and 375px DOM checks confirm one margin, a 335px textarea and no horizontal overflow.

**Evidence:** src/Audience.stories.tsx Closed and meta decorator; local static Storybook at 1280px and 375px. Hosted result pending.

## Review status after a packet revision

- Entry: j97431jr099c0b4c977mv2kzdh8kwd4k
- At: 2026-12-11T05:33:46.021Z
- Phase: ui
- Cause: other
- Reviewed: false
- Packet revision: 1
- Who hit it: agent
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
- Packet revision: 2
- Who hit it: agent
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
- Packet revision: 2
- Who hit it: agent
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
- Packet revision: 4
- Who hit it: agent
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
- PR18 branch 0c3fc7f local npm run test:a11y passed 10 audience stories. Serving npm run build-storybook output and opening StorageUnavailable in Playwright at 375px and 1280px reproduced TestingLibraryElementError: Unable to find an accessible element with the role alert; captured DOM still showed Preparing your browser identity. The alert appeared afterward.

**Proposed interpretation:** The built story immediately queries an alert before asynchronous browser identity initialization has rejected and rendered the error state. This timing race is now reproduced locally in the static build at both hosted widths; awaiting the alert addresses it.

**What’s uncertain:** The hosted job log omits the assertion stack. Local static reproduction matches the failing story and widths; it does not prove every hosted failure had the identical cause. Visual baselines still require Nikema’s review.

Owner review controls on /build-log: “Clear and fair,” “Explain more,” or “Leave unresolved,” with an optional public note. Only “Clear and fair” marks reviewed.

**Observed problem:**

> PR18 Chromatic build 11 reported failed Storage Unavailable interactions at 375px and 1280px; local suite passed.

**Resolution:** Issue #6 previously validated the async wait in hosted build 12. PR #18 now has the same focused findByRole wait: its unchanged static build reproduced the missing-alert interaction error at 375px and 1280px; rebuilt static stories finish without errors at both widths after the change. All 24 local Storybook tests, lint and static build pass. New hosted confirmation for PR #18 remains pending; no visual baselines accepted.

**Evidence:** PR18 local static Storybook before/after check, 375px and 1280px; npm run test:a11y (24 passing), npm run lint, npm run build-storybook. Original hosted failure: https://github.com/prophen/ask-the-room/actions/runs/48718295939/job/149758166209

## Selected vote contrast

- Entry: j97b6xkx2yjjcrc43y0jpph9058kwas3
- At: 2026-12-11T05:12:10.028Z
- Phase: ui
- Cause: other
- Reviewed: false
- Packet revision: 1
- Who hit it: agent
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
- Packet revision: 1
- Who hit it: agent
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
- Packet revision: 1
- Who hit it: agent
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
- Packet revision: 1
- Who hit it: agent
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
- Packet revision: 4
- Who hit it: agent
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
- Packet revision: 2
- Who hit it: agent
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
- Packet revision: 0
- Who hit it: agent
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
- Packet revision: 0
- Who hit it: agent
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

### Review history (newest first)

- 2026-12-11T02:16:23.575Z — clear-and-fair; packet revision 0; source: existing-response
  Note: (none)

**Observed problem:**

> The skill says built-in paginate does not work across component boundaries; Convex 1.51.2 bundled docs explicitly say it works with usePaginatedQuery.

**Resolution:** Verified on the Convex 1.51.2 dev deployment: app-wrapper pagination returned distinct cursor pages, cause filtering worked, and the component-boundary unit tests passed. Used built-in paginate with usePaginatedQuery. Browser rendering remains unverified.

**Suggested fix:** Update convex-create-component pagination guidance to match the current runtime and document the one-paginated-call limit.

**Evidence:** Compare .agents/skills/convex-create-component/SKILL.md Critical Rules with node_modules/convex/docs/components/authoring.mdx Pagination in convex 1.51.2. Cause classification awaits human review.

**Docs consulted:**

- https://docs.convex.dev/components/authoring

## Original inputs and later corrections

Original files remain unchanged. The differences below compare recorded inputs with this export; they do not establish the dates or authors of edits. Review history records decisions, not a complete packet-edit audit trail.

### docs/entries/001-pagination-guidance.json

Source: [preserved input](docs/entries/001-pagination-guidance.json); live entry: j974hx5df06mkz072swf05jcth8kxq9m. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Pending: implement the version-matched built-in pagination path and verify it against the dev backend.",
  "current": "Verified on the Convex 1.51.2 dev deployment: app-wrapper pagination returned distinct cursor pages, cause filtering worked, and the component-boundary unit tests passed. Used built-in paginate with usePaginatedQuery. Browser rendering remains unverified."
}
```

### docs/entries/002-explicit-table-ids.json

Source: [preserved input](docs/entries/002-explicit-table-ids.json); live entry: j971qwvszejfcccgyktstved2d8kw7v7. matched by feature and task.

**cause** (original → current):

```json
{
  "field": "cause",
  "original": "agent-ignored-docs",
  "current": "other"
}
```

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Pending: include explicit table names and rerun lint and backend validation.",
  "current": "Added explicit table names to all three patch calls. npm run lint and backend deployment with component typechecking passed."
}
```

### docs/entries/003-auth-test-issuer.json

Source: [preserved input](docs/entries/003-auth-test-issuer.json); live entry: j97bqgr1axn8vkn5bm3s74sg1x8kwy0z. matched by feature and task.

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "The local auth test stopped before it could test owner permissions because it lacked a URL the deployed backend normally supplies.",
    "evidence": [
      "The first full auth test failed with the missing CONVEX_CLOUD_URL error. The six existing component tests passed.",
      "After supplying the issuer URL, the test failed loading password-hash-wasm/rust/pkg/argon2id/argon2id_bg.wasm. The deployed auth components had already installed successfully.",
      "The final seven-test run passed using real auth-core session lookup, owner assignment, decision persistence, revision checks, and sign-out revocation. Password hashing is outside that final local test.",
      "The owner-provisioning command successfully exercised real sign-up, password sign-in, owner lookup, and sign-out revocation on the dev backend. No finding was marked reviewed. Browser form interaction and reload persistence have not been verified."
    ],
    "interpretation": "A test-environment setup omission, not evidence of a deployed sign-in failure.",
    "uncertainty": "The local WASM import issue is unresolved; custom loader attempts did not fix it and were removed. This test proves review authorization with auth-core sessions, not the password hashing path. We have not established whether testing docs cover these requirements."
  },
  "current": {
    "evidence": [
      "The first full auth test failed with the missing CONVEX_CLOUD_URL error. The six existing component tests passed.",
      "After supplying the issuer URL, the test failed loading password-hash-wasm/rust/pkg/argon2id/argon2id_bg.wasm. The deployed auth components had already installed successfully.",
      "The final seven-test run passed using real auth-core session lookup, owner assignment, decision persistence, revision checks, and sign-out revocation. Password hashing is outside that final local test.",
      "The owner-provisioning command successfully exercised real sign-up, password sign-in, owner lookup, and sign-out revocation on the dev backend. No finding was marked reviewed. Browser form interaction and reload persistence have not been verified."
    ],
    "interpretation": "A test-environment setup omission, not evidence of a deployed sign-in failure.",
    "uncertainty": "The local WASM import issue is unresolved; custom loader attempts did not fix it and were removed. This test proves review authorization with auth-core sessions, not the password hashing path. We have not established whether testing docs cover these requirements.",
    "whatHappened": "The local auth test stopped before it could test owner permissions because it lacked a URL the deployed backend normally supplies."
  }
}
```

### docs/entries/004-chromatic-exit-status.json

Source: [preserved input](docs/entries/004-chromatic-exit-status.json); live entry: j979gxvc1j022nq073wfk4whx18kw0hf. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Investigation in progress. The exact local command skipped the already accepted build; a forced local rebuild is running before any configuration change.",
  "current": "Observed hosted resolution in later build 4 (803fb23): GitHub Actions chromatic job passed, 10 stories/40 snapshots, no changes; UI Tests reports 20 tests unchanged. Original run 48713909880 remains failed at attempt 1, so this is later-run validation, not a retry claim. exitZeroOnChanges=false is preserved. No new baseline acceptance performed."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "The publishing job stayed red even though Chromatic reported the changes accepted and its UI Tests check was green.",
    "evidence": [
      "GitHub Actions run 48713909880, job 149743627865: build and upload succeeded; final output was '20 changes accepted' followed by exit code 1.",
      "PR #2 at commit 525d16a: UI Tests success, '20 visual and accessibility changes accepted as baselines'; accessibility and Storybook Publish also passed.",
      "Local npm run chromatic -- --ci skipped the accepted build and exited 0 before any edits.",
      "Chromatic configuration reference documents exitZeroOnChanges=false as exiting 1 on detected visual changes, and true as returning 0 without accepting changes."
    ],
    "interpretation": "The CLI's change-detection exit policy conflicts with using Chromatic's separately reported review status as the review gate. The observed job failure is not evidence of a Storybook build or accessibility-test error.",
    "uncertainty": "The original changes and acceptance event have not been reproduced locally. We have not established why the twenty baselines changed or who accepted them. A fresh rebuild cannot recreate the earlier baseline state."
  },
  "current": {
    "evidence": [
      "GitHub Actions run 48713909880, job 149743627865: build and upload succeeded; final output was '20 changes accepted' followed by exit code 1.",
      "PR #2 at commit 525d16a: UI Tests success, '20 visual and accessibility changes accepted as baselines'; accessibility and Storybook Publish also passed.",
      "Local npm run chromatic -- --ci skipped the accepted build and exited 0 before any edits.",
      "Chromatic configuration reference documents exitZeroOnChanges=false as exiting 1 on detected visual changes, and true as returning 0 without accepting changes.",
      "Before any configuration edits, npm run chromatic -- --ci --force-rebuild completed build 3 with exit 0, no changes, ten stories and forty snapshots.",
      "Issue #9 checked original run 48713909880: attempt 1 remains failed (525d16a).",
      "https://github.com/prophen/ask-the-room/actions/runs/48714776651/job/149746499146: later hosted build 4 at 803fb23 completed 10 stories/40 snapshots with no changes and exit 0; PR2 UI Tests reports 20 tests unchanged."
    ],
    "interpretation": "The failed job reflects change detection in build 2 under exitZeroOnChanges=false. The accepted baseline now passes a forced rebuild without code changes. The evidence supports retrying the stale job, not suppressing future change-detection failures.",
    "uncertainty": "The original changes and acceptance event could not be reproduced against the accepted baseline. We have not established why the twenty baselines changed or who accepted them. Original run attempt 1 remains failed; the successful hosted build 4 is a later commit/run, not a retry of that exact job. Baseline acceptance alone does not establish accessibility quality.",
    "whatHappened": "The publishing job stayed red even though Chromatic reported the changes accepted and its UI Tests check was green."
  }
}
```

### docs/entries/033-share-deploy-checkout.json

Source: [preserved input](docs/entries/033-share-deploy-checkout.json); live entry: j975592y10p5f6fymewp2p4x818kzp59. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Identified the production acceptance checkout and corrected the status statement. Frontend-only upload and live verification are pending.",
  "current": "Published only frontend assets from the production acceptance checkout using static-hosting upload --build --prod --spa. Deployment bfe7e903-af55-4e26-aa70-7a620b2557d7 completed. Live GET checks for / and /build-log returned the new metadata; social-share.png, favicon.svg, favicon.ico and apple-touch-icon.png matched local bytes. Existing app JS index-8KwOCivg.js and CSS index-BslAeSQa.css remained unchanged. No backend code deployment was performed. Social-platform preview caches and full Q&A acceptance were not retested."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "The agent described the app as unfinished because this thread was working in an older checkout. Deployment preparation revealed the newer production checkout.",
    "evidence": [
      "git worktree list: thread checkout chore/chromatic-accessibility at 803fb23; production acceptance checkout at 49f5564.",
      "Production checkout README documents the completed release at beaming-pika-848.convex.site and user-reported acceptance.",
      "GET https://beaming-pika-848.convex.site/ returned the existing app HTML before deployment.",
      "Production buildLog:list returned no queued explain-more responses before this entry was added."
    ],
    "interpretation": "The agent treated the local branch as the authoritative project state. This is a context-checking mistake, not evidence of a Convex product or documentation defect.",
    "uncertainty": "This session has not repeated the production checkout's full Q&A acceptance tests. No older frontend or backend was deployed during this attempt."
  },
  "current": {
    "evidence": [
      "git worktree list: thread checkout chore/chromatic-accessibility at 803fb23; production acceptance checkout at 49f5564.",
      "Production checkout README documents the completed release at beaming-pika-848.convex.site and user-reported acceptance.",
      "GET https://beaming-pika-848.convex.site/ returned the existing app HTML before deployment.",
      "Production buildLog:list returned no queued explain-more responses before this entry was added."
    ],
    "interpretation": "The agent treated the local branch as the authoritative project state. This is a context-checking mistake, not evidence of a Convex product or documentation defect.",
    "uncertainty": "This session has not repeated the production checkout's full Q&A acceptance tests. No older frontend or backend was deployed during this attempt.",
    "whatHappened": "The agent described the app as unfinished because this thread was working in an older checkout. Deployment preparation revealed the newer production checkout."
  }
}
```

### docs/entries/audience-identity-race.json

Source: [preserved input](docs/entries/audience-identity-race.json); live entry: j977yb1es4d9ntgd16wnv26k158kwfwj. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Pending validation.",
  "current": "Initialization uses Web Locks where supported; every submission rereads the current stored identity. A browser story verifies changed storage identity is used rather than the mount-time value. A live Chromium check opened same-context tabs concurrently and observed matching IDs, with a distinct ID in a separate context."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "Scoped code review found that concurrent first-open tabs could retain different generated IDs.",
    "evidence": [
      "src/audienceIdentity.ts read/create/write sequence had no coordination.",
      "src/Audience.tsx retained the initial ID in useState for every submission.",
      "Independent reviewer identified the interleaving; no concurrent browser reproduction was performed before the fix."
    ],
    "interpretation": "Client initialization and cached identity could diverge from the final shared storage value. This is an application-level race, not an established Convex problem.",
    "uncertainty": "Frequency and actual concurrent first-open behavior have not been measured. Browser IDs are not authenticated identities."
  },
  "current": {
    "evidence": [
      "src/audienceIdentity.ts read/create/write sequence had no coordination.",
      "src/Audience.tsx retained the initial ID in useState for every submission.",
      "Independent reviewer identified the interleaving; no concurrent browser reproduction was performed before the fix."
    ],
    "interpretation": "Client initialization and cached identity could diverge from the final shared storage value. This is an application-level race, not an established Convex problem.",
    "uncertainty": "Frequency and actual concurrent first-open behavior have not been measured. Browser IDs are not authenticated identities.",
    "whatHappened": "Scoped code review found that concurrent first-open tabs could retain different generated IDs."
  }
}
```

### docs/entries/closed-story-layout.json

Source: [preserved input](docs/entries/closed-story-layout.json); live entry: j97fhyj0n25xramcwm48hc33eh8kwrqg. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Pending validation.",
  "current": "The shared decorator now owns the single row and margin and derives its closed styling from open=false. Closed uses the normal AskForm instead of nesting a page layout. A story asserts one row, one margin and disabled submission. All 24 Storybook tests, lint and static build pass; desktop visual inspection and 375px DOM checks confirm one margin, a 335px textarea and no horizontal overflow."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "Nikema’s Chromatic screenshot showed a squeezed ask form and two dark margins in Questions/Closed at 1280px.",
    "evidence": [
      "User-provided screenshot of Chromatic build 17, Questions/Closed, 1280px.",
      "src/Audience.stories.tsx meta decorator renders row, record and margin; Closed.render nests another row, record and margin inside it."
    ],
    "interpretation": "The fixture duplicated the page layout. This is a Storybook composition error; the real TalkPage uses one layout.",
    "uncertainty": "The separate Home/Default instability is still being investigated and is not established as related."
  },
  "current": {
    "evidence": [
      "User-provided screenshot of Chromatic build 17, Questions/Closed, 1280px.",
      "src/Audience.stories.tsx meta decorator renders row, record and margin; Closed.render nests another row, record and margin inside it."
    ],
    "interpretation": "The fixture duplicated the page layout. This is a Storybook composition error; the real TalkPage uses one layout.",
    "uncertainty": "The separate Home/Default instability is still being investigated and is not established as related.",
    "whatHappened": "Nikema’s Chromatic screenshot showed a squeezed ask form and two dark margins in Questions/Closed at 1280px."
  }
}
```

### docs/entries/home-mobile-instability.json

Source: [preserved input](docs/entries/home-mobile-instability.json); live entry: j972pzs78at0nehzv0xt22j9tx8kw5t6. matched by feature and task.

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "Build 17 auto-ignored Home/Default at 375px as unstable. This is separate from the fixed storage-error interaction and Closed-story nesting.",
    "evidence": [
      "https://www.chromatic.com/test?appId=6b1b73f36de237ade34ff4b2&id=6b1b93c2307019443d2d7411: unstable, 375px, auto-ignored.",
      "Build17 linked Playwright trace: first screenshot clip height 1195 at 1.4s; final measurement height 1194 at 1.9s.",
      "Local static Home story at 375px after document.fonts.ready: three reloads each returned body/shell height 1194.0625 and scrollHeight 1194.",
      "Storybook loads Public Sans and Source Serif 4 from Google Fonts. The hosted trace shows a font request and later stylesheet request; timing alone does not establish causation."
    ],
    "interpretation": "The capture dimensions differ by one pixel. Fractional layout rounding or resource timing are possible explanations, not established causes. The prior claim that only baseline review remained was incomplete.",
    "uncertainty": "No repeated local variation was observed. Exact differing pixels and the cause of the hosted change have not been established. Do not treat the warning as fixed."
  },
  "current": {
    "evidence": [
      "https://www.chromatic.com/test?appId=6b1b73f36de237ade34ff4b2&id=6b1b93c2307019443d2d7411: unstable, 375px, auto-ignored.",
      "Build17 linked Playwright trace: first screenshot clip height 1195 at 1.4s; final measurement height 1194 at 1.9s.",
      "Local static Home story at 375px after document.fonts.ready: three reloads each returned body/shell height 1194.0625 and scrollHeight 1194.",
      "Storybook loads Public Sans and Source Serif 4 from Google Fonts. The hosted trace shows a font request and later stylesheet request; timing alone does not establish causation."
    ],
    "interpretation": "The capture dimensions differ by one pixel. Fractional layout rounding or resource timing are possible explanations, not established causes. The prior claim that only baseline review remained was incomplete.",
    "uncertainty": "No repeated local variation was observed. Exact differing pixels and the cause of the hosted change have not been established. Do not treat the warning as fixed.",
    "whatHappened": "Build 17 auto-ignored Home/Default at 375px as unstable. This is separate from the fixed storage-error interaction and Closed-story nesting."
  }
}
```

### docs/entries/issue-10-id-guidance.json

Source: [preserved input](docs/entries/issue-10-id-guidance.json); live entry: j970jm8z07bj91w1vnjc1z3n2d8kywqd. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Not yet validated.",
  "current": "Followed installed authoring docs: string IDs in host validators, typed IDs inside component storage. The copied component generated fresh APIs, passed component typechecking and the real local host smoke. Documented the exception in docs/build-log-reuse.md; installed skill source remains unchanged."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "The general skill rule omits an exception that the installed component guide explicitly requires.",
    "evidence": [
      ".agents/skills/convex-expert/SKILL.md: v.id(tableName) for IDs, never v.string().",
      "node_modules/convex/docs/components/authoring.mdx, Id types and validation: component IDs become strings; v.id cannot represent another component table."
    ],
    "interpretation": "The skill rule needs a component-boundary exception. The version-matched guide takes precedence here.",
    "uncertainty": "This is a comparison of the installed instructions, not proof of an upstream defect or that it caused earlier implementation mistakes."
  },
  "current": {
    "evidence": [
      ".agents/skills/convex-expert/SKILL.md: v.id(tableName) for IDs, never v.string().",
      "node_modules/convex/docs/components/authoring.mdx, Id types and validation: component IDs become strings; v.id cannot represent another component table."
    ],
    "interpretation": "The skill rule needs a component-boundary exception. The version-matched guide takes precedence here.",
    "uncertainty": "This is a comparison of the installed instructions, not proof of an upstream defect or that it caused earlier implementation mistakes.",
    "whatHappened": "The general skill rule omits an exception that the installed component guide explicitly requires."
  }
}
```

### docs/entries/issue-10-mcp-selection.json

Source: [preserved input](docs/entries/issue-10-mcp-selection.json); live entry: j970w716a0je4vt77g2wfextcn8kzbn1. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Not resolved yet; configure only the already identified development deployment and retry status.",
  "current": "Configured this worktree with the known development deployment. MCP status then selected posh-toucan-669; run successfully read buildLog:list and buildLog:counts, and functionSpec returned metadata. Production tools were not exercised."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "The MCP status tool executed but could not select a deployment for this fresh worktree.",
    "evidence": [
      "Initial mcp__convex status returned the missing CONVEX_DEPLOYMENT error.",
      "The worktree had no .env.local file."
    ],
    "interpretation": "The missing worktree configuration explains this selection failure; it does not show that the MCP server is unavailable.",
    "uncertainty": "Other MCP calls have not yet been exercised. No production access is being tested."
  },
  "current": {
    "evidence": [
      "Initial mcp__convex status returned the missing CONVEX_DEPLOYMENT error.",
      "The worktree had no .env.local file."
    ],
    "interpretation": "The missing worktree configuration explains this selection failure; it does not show that the MCP server is unavailable.",
    "uncertainty": "Other MCP calls have not yet been exercised. No production access is being tested.",
    "whatHappened": "The MCP status tool executed but could not select a deployment for this fresh worktree."
  }
}
```

### docs/entries/issue-10-pagination-smoke.json

Source: [preserved input](docs/entries/issue-10-pagination-smoke.json); live entry: j978v0ceqpj6gyhp6qj603yqjs8kyyke. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Not yet validated; follow continueCursor until isDone instead of predicting the final page.",
  "current": "Changed the smoke driver to follow continueCursor until isDone for entries and history. On a fresh local backend, it returned exactly two unique entries and all four initial history events; the complete smoke passed."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "The first real pagination check failed on the smoke driver’s completion assumption.",
    "evidence": [
      "node examples/build-log-host/smoke.mjs failed at assert.equal(second.isDone, true): false !== true.",
      "Two synthetic records had been added to the fresh local component."
    ],
    "interpretation": "The driver inferred completion from the number of records instead of following the returned pagination contract.",
    "uncertainty": "The response alone does not establish why this backend needs a further page or how often it occurs."
  },
  "current": {
    "evidence": [
      "node examples/build-log-host/smoke.mjs failed at assert.equal(second.isDone, true): false !== true.",
      "Two synthetic records had been added to the fresh local component."
    ],
    "interpretation": "The driver inferred completion from the number of records instead of following the returned pagination contract.",
    "uncertainty": "The response alone does not establish why this backend needs a further page or how often it occurs.",
    "whatHappened": "The first real pagination check failed on the smoke driver’s completion assumption."
  }
}
```

### docs/entries/issue-10-reuse-cli.json

Source: [preserved input](docs/entries/issue-10-reuse-cli.json); live entry: j97a4aakf6v24pfdpnvbxncswx8kyrze. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Not yet validated.",
  "current": "Handled empty successful CLI stdout as null. The real local second-host smoke completed all checks, including the provisioning and null-returning review/correction/resolution mutations."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "The smoke driver stopped after owner provisioning because it tried to JSON-parse empty CLI output.",
    "evidence": [
      "Initial node examples/build-log-host/smoke.mjs: anonymous/non-owner add rejection passed, then JSON.parse failed at log:provision.",
      "The execFileSync command succeeded; its captured stdout was empty."
    ],
    "interpretation": "The test driver assumed that every CLI success prints a JSON value. This is a driver assumption failure, not an observed component failure.",
    "uncertainty": "Only this null-returning command was observed; no general CLI output contract is inferred."
  },
  "current": {
    "evidence": [
      "Initial node examples/build-log-host/smoke.mjs: anonymous/non-owner add rejection passed, then JSON.parse failed at log:provision.",
      "The execFileSync command succeeded; its captured stdout was empty."
    ],
    "interpretation": "The test driver assumed that every CLI success prints a JSON value. This is a driver assumption failure, not an observed component failure.",
    "uncertainty": "Only this null-returning command was observed; no general CLI output contract is inferred.",
    "whatHappened": "The smoke driver stopped after owner provisioning because it tried to JSON-parse empty CLI output."
  }
}
```

### docs/entries/issue-11-acceptance-driver.json

Source: [preserved input](docs/entries/issue-11-acceptance-driver.json); live entry: j977x3fxw7nt0ve4qbwva3420s8ky4fp. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Investigation pending.",
  "current": "Added non-secret phase/error-kind diagnostics. They located the rejection assertion mismatch; corrected checks passed in the live production run. Intermediate runs left four partial talk fixtures; their state and cleanup are recorded separately. No credentials or tokens were printed."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "The first API driver run stopped with only a redacted generic error.",
    "evidence": [
      "scripts/production-acceptance.mjs catch handler omitted the current phase.",
      "Production public query still returned 29 entries and no synthetic authorization fixture."
    ],
    "interpretation": "The driver did not expose enough non-secret diagnostic context to locate its failed check.",
    "uncertainty": "The underlying failed step is not yet identified; this does not establish an application defect."
  },
  "current": {
    "evidence": [
      "scripts/production-acceptance.mjs catch handler omitted the current phase.",
      "Production public query still returned 29 entries and no synthetic authorization fixture."
    ],
    "interpretation": "The driver did not expose enough non-secret diagnostic context to locate its failed check.",
    "uncertainty": "The underlying failed step is not yet identified; this does not establish an application defect.",
    "whatHappened": "The first API driver run stopped with only a redacted generic error."
  }
}
```

### docs/entries/issue-11-interactive-deploy.json

Source: [preserved input](docs/entries/issue-11-interactive-deploy.json); live entry: j97agbqh00enwg7r1h1642nsyh8kymdx. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Pending interactive retry.",
  "current": "Reran the same approved deployment in a PTY and answered its production confirmation. The backend deployed successfully to beaming-pika-848. No additional user approval was needed for the same action."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "The deployment command exited before pushing backend code because its production confirmation could not read input.",
    "evidence": [
      "CLI named beaming-pika-848 and exited 1 at its production confirmation prompt."
    ],
    "interpretation": "The terminal mode prevented the CLI from receiving the already-authorized confirmation.",
    "uncertainty": "No production code change was reported before this exit; the retry has not yet completed."
  },
  "current": {
    "evidence": [
      "CLI named beaming-pika-848 and exited 1 at its production confirmation prompt."
    ],
    "interpretation": "The terminal mode prevented the CLI from receiving the already-authorized confirmation.",
    "uncertainty": "No production code change was reported before this exit; the retry has not yet completed.",
    "whatHappened": "The deployment command exited before pushing backend code because its production confirmation could not read input."
  }
}
```

### docs/entries/issue-11-landing-copy.json

Source: [preserved input](docs/entries/issue-11-landing-copy.json); live entry: j972thwewap7zbrymcs63s35718ky0tz. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Pending validation of corrected copy; production publication not yet approved.",
  "current": "Replaced the obsolete milestone sentence with joining/starting instructions and changed Works now to build provenance. App build and Home accessibility/interaction check passed. Published frontend 1e0025a as hosting deployment 2b84df70-9e54-4c60-a80c-4d5f6ffe37a7; the production browser confirmed the new introduction and absence of both old phrases. Production auth and full Q&A acceptance remain pending."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "Nikema reported the landing page said only part of the app was working. Source inspection confirmed the old milestone sentence.",
    "evidence": [
      "src/App.tsx Home introduction: It is being built on Convex with a coding agent, and only part of it works so far.",
      "The same Home view already offers Join a talk and Start a talk."
    ],
    "interpretation": "The introductory copy was retained from an earlier development milestone.",
    "uncertainty": "This wording correction does not establish successful production auth or Q&A acceptance; those checks remain pending."
  },
  "current": {
    "evidence": [
      "src/App.tsx Home introduction: It is being built on Convex with a coding agent, and only part of it works so far.",
      "The same Home view already offers Join a talk and Start a talk."
    ],
    "interpretation": "The introductory copy was retained from an earlier development milestone.",
    "uncertainty": "This wording correction does not establish successful production auth or Q&A acceptance; those checks remain pending.",
    "whatHappened": "Nikema reported the landing page said only part of the app was working. Source inspection confirmed the old milestone sentence."
  }
}
```

### docs/entries/issue-11-owner-target.json

Source: [preserved input](docs/entries/issue-11-owner-target.json); live entry: j972sxp6xssqznzn76cvxrnt9d8kyyz1. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Pending validation of explicit target guards.",
  "current": "Provisioning now requires a known explicit deployment, matches the HTTP URL to it, rejects a deploy-key override, and passes that deployment to the internal role mutation. Four unsafe configurations were rejected before credential reads or network access. Live successful production provisioning remains pending approval and owner credentials."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "Code inspection found two independently selected targets in the owner provisioning script.",
    "evidence": [
      "scripts/provision-owner.mjs constructed its HTTP client from VITE_CONVEX_URL and invoked convex run without a deployment selector."
    ],
    "interpretation": "A mismatched local environment could create an account in one deployment and attempt a role grant in another.",
    "uncertainty": "No mismatched write or unauthorized owner grant was observed. This is a preparation-time code finding."
  },
  "current": {
    "evidence": [
      "scripts/provision-owner.mjs constructed its HTTP client from VITE_CONVEX_URL and invoked convex run without a deployment selector."
    ],
    "interpretation": "A mismatched local environment could create an account in one deployment and attempt a role grant in another.",
    "uncertainty": "No mismatched write or unauthorized owner grant was observed. This is a preparation-time code finding.",
    "whatHappened": "Code inspection found two independently selected targets in the owner provisioning script."
  }
}
```

### docs/entries/issue-11-production-error-redaction.json

Source: [preserved input](docs/entries/issue-11-production-error-redaction.json); live entry: j97cfsqvcrx8thdam658mvka3d8kzq61. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Pending corrected negative checks and positive owner-write validation.",
  "current": "Removed development-message regex assumptions from production checks. Live run passed unauthorized rejection with unchanged synthetic record, successful owner write, closed-intake rejection and all Q&A checks. The separate public-access smoke also uses rejection without dev-only text."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "The mutation rejected, but the test failed because the detailed development error message was absent.",
    "evidence": [
      "AssertionError: input did not match /Only the owner/. Input: Error: [Request ID: 118ebcdb05b82ede] Server Error.",
      "Three runs stopped at this assertion before creating a log fixture."
    ],
    "interpretation": "The test assumed production exposes detailed plain Error messages; installed docs say production server error details are hidden unless wrapped in ConvexError.",
    "uncertainty": "Rejection alone does not establish its cause; positive authorized writes and unchanged-record checks are needed to support the authorization conclusion."
  },
  "current": {
    "evidence": [
      "The observed assertion expected /Only the owner/ but received Error: [Request ID: 118ebcdb05b82ede] Server Error.",
      "node_modules/convex/docs/functions/error-handling/error-handling.mdx, Differences in error reporting between dev and prod: server errors are redacted; application errors retain custom data.",
      "docs/issue-11-production-acceptance-results.json: positive owner write succeeded; unauthorized writes left the valid synthetic record unchanged."
    ],
    "interpretation": "The driver used error-message text as a production authorization assertion. The revised driver checks rejection, record integrity and a successful authorized counterpart instead.",
    "uncertainty": "A rejected request alone does not identify its cause. The combined positive and negative checks establish the scoped tested behavior, not an exhaustive security audit.",
    "whatHappened": "Production rejected the non-owner write, but the test failed because it expected the detailed development error message. A later closed-intake check had the same message-matching assumption."
  }
}
```

### docs/entries/issue-11-upload-tls.json

Source: [preserved input](docs/entries/issue-11-upload-tls.json); live entry: j97bcpgsvq44rjawyn1rw4pqx58kzhwc. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Pending upload retry.",
  "current": "Retried only the approved frontend upload via npm run hosting:prod. Upload c8cc3617-93f8-4435-ad98-0ed5f29b63f7 published successfully; browser checks confirmed production routes, assets and the correct backend URL. The original TLS root cause remains unknown."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "Backend deployment succeeded, but the static upload failed before publication.",
    "evidence": [
      "Backend CLI confirmed beaming-pika-848 deployed.",
      "Upload 30a789b5-838c-44b1-ad6b-17dfd2fc971a exited 1 with a TLS bad record MAC error after two file uploads."
    ],
    "interpretation": "The reported failure occurred in the upload transport. Its underlying network or TLS cause is unknown.",
    "uncertainty": "No diagnosis establishes which peer or network layer caused the failure. Cleanup was reported by the CLI, not independently audited."
  },
  "current": {
    "evidence": [
      "Backend CLI confirmed beaming-pika-848 deployed.",
      "Upload 30a789b5-838c-44b1-ad6b-17dfd2fc971a exited 1 with a TLS bad record MAC error after two file uploads."
    ],
    "interpretation": "The reported failure occurred in the upload transport. Its underlying network or TLS cause is unknown.",
    "uncertainty": "No diagnosis establishes which peer or network layer caused the failure. Cleanup was reported by the CLI, not independently audited.",
    "whatHappened": "Backend deployment succeeded, but the static upload failed before publication."
  }
}
```

### docs/entries/issue-12-live-asset-drift.json

Source: [preserved input](docs/entries/issue-12-live-asset-drift.json); live entry: j97enw6kn6t664kbjt2gdc3cyx8kz3p6. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Pending byte comparison and preservation of the live assets in this release branch. No production deployment was attempted.",
  "current": "Preserved the already-published metadata and five assets in merged PR #27. After production publication c190ba95-6c14-45ef-a74e-ceced746107f, browser fetch hashes for all five assets match their pre-release hashes. The served new JavaScript uses the production backend URL. No social-platform cache behavior is claimed."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "Production includes a newer asset-only publication than this release branch's base. Source inspection located the matching uncommitted files in the production-acceptance checkout.",
    "evidence": [
      "Fresh origin/main was ece6c7d; its index.html has no Open Graph tags and it has no public directory.",
      "Public production GET on December 12 returned Open Graph/Twitter tags and social-share.png/icon URLs.",
      "The production log's Older checkout mistaken for current app status entry records hosting deployment bfe7e903-af55-4e26-aa70-7a620b2557d7."
    ],
    "interpretation": "Published assets had not yet been incorporated into the branch used for the next release, creating a regression risk. No regression has been deployed by this thread.",
    "uncertainty": "This does not establish why those changes were uncommitted, or prove social-platform preview cache behavior. Asset byte checks cannot replace a full browser acceptance run."
  },
  "current": {
    "evidence": [
      "Fresh origin/main was ece6c7d; its index.html has no Open Graph tags and it has no public directory.",
      "Public production GET on December 12 returned Open Graph/Twitter tags and social-share.png/icon URLs.",
      "The production log's Older checkout mistaken for current app status entry records hosting deployment bfe7e903-af55-4e26-aa70-7a620b2557d7."
    ],
    "interpretation": "Published assets had not yet been incorporated into the branch used for the next release, creating a regression risk. No regression has been deployed by this thread.",
    "uncertainty": "This does not establish why those changes were uncommitted, or prove social-platform preview cache behavior. Asset byte checks cannot replace a full browser acceptance run.",
    "whatHappened": "Production includes a newer asset-only publication than this release branch's base. Source inspection located the matching uncommitted files in the production-acceptance checkout."
  }
}
```

### docs/entries/issue-12-release-docs.json

Source: [preserved input](docs/entries/issue-12-release-docs.json); live entry: j97cvcqz5p0kfp7j4j77fyrpns8kz19w. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Pending correction and local validation; no production write authorized in this thread.",
  "current": "Corrected README, reuse export verification and historical runbook entry points. Relative README links and public production/repository URLs were checked. Deployed merged source 9d2fa3a to beaming-pika-848; the production browser renders the new homepage and resolves SAMPLE through its join link. Full auth/phone acceptance remains inherited from issue #11, not repeated by this documentation correction."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "Current release status was appended to the documentation without updating earlier present-tense summaries. The reuse guide also still tells readers to verify the production export against dev.",
    "evidence": [
      "README.md Current milestone and Next sections describe production as unpublished/future.",
      "docs/issue-11-acceptance.md records completed API checks and user-reported browser and phone checks.",
      "package.json log:export reads .env.production.example; docs/build-log-reuse.md still supplies .env.local to the verifier."
    ],
    "interpretation": "The release documentation accumulated historical updates but retained stale entry-point instructions. This is a documentation maintenance error, not evidence of a Convex defect.",
    "uncertainty": "The production acceptance evidence is inherited and has not been repeated here. Corrected documentation does not establish new browser, accessibility, load or security results."
  },
  "current": {
    "evidence": [
      "README.md Current milestone and Next sections describe production as unpublished/future.",
      "docs/issue-11-acceptance.md records completed API checks and user-reported browser and phone checks.",
      "package.json log:export reads .env.production.example; docs/build-log-reuse.md still supplies .env.local to the verifier."
    ],
    "interpretation": "The release documentation accumulated historical updates but retained stale entry-point instructions. This is a documentation maintenance error, not evidence of a Convex defect.",
    "uncertainty": "The production acceptance evidence is inherited and has not been repeated here. Corrected documentation does not establish new browser, accessibility, load or security results.",
    "whatHappened": "Current release status was appended to the documentation without updating earlier present-tense summaries. The reuse guide also still tells readers to verify the production export against dev."
  }
}
```

### docs/entries/issue-6-closed-story-layout.json

Source: [preserved input](docs/entries/issue-6-closed-story-layout.json); live entry: j973anjm8kzeef1fjd6r75a7018kw8ap. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Unresolved; remove the nested layout and apply closed styling to the shared wrapper.",
  "current": "Removed the nested Closed row. The shared decorator now applies closed styling and status text when open=false. Headless Chromium at 1280px and 375px confirmed one row, one margin, no nested row, disabled submit, and no overflow; textarea widths were 716px and 335px. 28 story tests, lint and static Storybook build passed. Human visual approval remains outstanding; denial was not changed."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "Nikema denied the closed audience story. Its form was compressed into a nested column with a separate dark Questions closed block beside it and another large dark margin outside.",
    "evidence": [
      "User-provided IMG_2138.png shows Questions:Closed, build 12, 1280px.",
      "src/Audience.stories.tsx: the shared decorator creates row/record/margin; Closed creates another row/record/margin inside that record.",
      "PR19 UI Tests reports one visual and accessibility change denied."
    ],
    "interpretation": "The story duplicated the page layout. The nested grid narrowed the form and duplicated the margin. The inspected production audience wrapper is not part of this story composition.",
    "uncertainty": "The user stated the denial without describing every concern. Fixing the demonstrated nesting does not establish their visual acceptance or validate all production layouts."
  },
  "current": {
    "evidence": [
      "User-provided IMG_2138.png shows Questions:Closed, build 12, 1280px.",
      "src/Audience.stories.tsx: the shared decorator creates row/record/margin; Closed creates another row/record/margin inside that record.",
      "PR19 UI Tests reports one visual and accessibility change denied."
    ],
    "interpretation": "The story duplicated the page layout. The nested grid narrowed the form and duplicated the margin. The inspected production audience wrapper is not part of this story composition.",
    "uncertainty": "The user stated the denial without describing every concern. Fixing the demonstrated nesting does not establish their visual acceptance or validate all production layouts.",
    "whatHappened": "Nikema denied the closed audience story. Its form was compressed into a nested column with a separate dark Questions closed block beside it and another large dark margin outside."
  }
}
```

### docs/entries/issue-6-hosted-story.json

Source: [preserved input](docs/entries/issue-6-hosted-story.json); live entry: j97dkt0e5da9d95jm4f9r5hb1s8kwmsz. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Unresolved; wait for the asynchronous alert before asserting its text.",
  "current": "Issue #6 previously validated the async wait in hosted build 12. PR #18 now has the same focused findByRole wait: its unchanged static build reproduced the missing-alert interaction error at 375px and 1280px; rebuilt static stories finish without errors at both widths after the change. All 24 local Storybook tests, lint and static build pass. New hosted confirmation for PR #18 remains pending; no visual baselines accepted."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "The predecessor PR failed two hosted interaction captures of Storage Unavailable while the local suite passed.",
    "evidence": [
      "https://github.com/prophen/ask-the-room/actions/runs/48718295939/job/149758166209: Failed interaction tests Questions > Storage Unavailable at both widths.",
      "src/Audience.stories.tsx uses getByRole(alert) immediately; src/Audience.tsx resolves getIdentity asynchronously.",
      "Local npm run test:a11y passed all 28 stories during issue #6."
    ],
    "interpretation": "An immediate lookup can run before the asynchronous error appears. Waiting for the alert addresses that race; the CI log does not include the underlying assertion error, so this is a proposed cause.",
    "uncertainty": "Hosted rerun has not yet confirmed the cause or resolution. Visual changes also need human review; they are separate from interaction errors."
  },
  "current": {
    "evidence": [
      "https://github.com/prophen/ask-the-room/actions/runs/48718295939/job/149758166209: Failed interaction tests Questions > Storage Unavailable at both widths.",
      "src/Audience.stories.tsx uses getByRole(alert) immediately; src/Audience.tsx resolves getIdentity asynchronously.",
      "Local npm run test:a11y passed all 28 stories during issue #6.",
      "https://github.com/prophen/ask-the-room/actions/runs/48719422152/job/149761871034: Chromatic build 12 completed 28 stories/112 snapshots; only 38 baseline changes need review, no failed interaction tests reported.",
      "PR18 branch 0c3fc7f local npm run test:a11y passed 10 audience stories. Serving npm run build-storybook output and opening StorageUnavailable in Playwright at 375px and 1280px reproduced TestingLibraryElementError: Unable to find an accessible element with the role alert; captured DOM still showed Preparing your browser identity. The alert appeared afterward."
    ],
    "interpretation": "The built story immediately queries an alert before asynchronous browser identity initialization has rejected and rendered the error state. This timing race is now reproduced locally in the static build at both hosted widths; awaiting the alert addresses it.",
    "uncertainty": "The hosted job log omits the assertion stack. Local static reproduction matches the failing story and widths; it does not prove every hosted failure had the identical cause. Visual baselines still require Nikema’s review.",
    "whatHappened": "The predecessor PR failed two hosted interaction captures of Storage Unavailable while the local suite passed."
  }
}
```

### docs/entries/issue-6-vote-contrast.json

Source: [preserved input](docs/entries/issue-6-vote-contrast.json); live entry: j97b6xkx2yjjcrc43y0jpph9058kwas3. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Unresolved; change selected background to blue with white text and rerun axe.",
  "current": "Changed selected button to white text on the blue background. The Selected story passed axe in the 28-story Chromium accessibility/interaction rerun. No full assistive-technology audit performed."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "The selected vote story failed the automated contrast check.",
    "evidence": [
      "npm run test:a11y: 27 passed, Selected failed with 2.34:1 contrast.",
      "src/index.css initially set only color and border-color on .vote-control .voted."
    ],
    "interpretation": "The new selected style inherited the dark action background, producing insufficient text contrast. This is a CSS implementation error.",
    "uncertainty": "The automated check covers this rendered state in Chromium; it is not a full visual or assistive-technology audit."
  },
  "current": {
    "evidence": [
      "npm run test:a11y: 27 passed, Selected failed with 2.34:1 contrast.",
      "src/index.css initially set only color and border-color on .vote-control .voted."
    ],
    "interpretation": "The new selected style inherited the dark action background, producing insufficient text contrast. This is a CSS implementation error.",
    "uncertainty": "The automated check covers this rendered state in Chromium; it is not a full visual or assistive-technology audit.",
    "whatHappened": "The selected vote story failed the automated contrast check."
  }
}
```

### docs/entries/issue-6-vote-label.json

Source: [preserved input](docs/entries/issue-6-vote-label.json); live entry: j973ervs4ya5ata9b481xcqhh18kxxhc. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Unresolved; use a stable visible Upvote label and aria-pressed for selection, then validate.",
  "current": "Kept visible Upvote text stable and used aria-pressed for selected state. Selected Storybook interaction verifies the accessible name contains Upvote and aria-pressed=true; the 28-story Chromium accessibility/interaction suite passed. No speech-input audit performed."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "Scoped review found that the selected vote button displayed Voted but was announced as Upvote followed by the question.",
    "evidence": [
      "src/Audience.tsx VoteButton before correction: aria-label Upvote: question.body; visible text selected between Voted and Upvote.",
      "Independent scoped agent review identified the mismatch by reading the implementation."
    ],
    "interpretation": "The implementation used two different labels for the same control, which could make speech input harder to use. This is an implementation choice, not evidence of a Convex defect.",
    "uncertainty": "No speech-input user test was performed. The review establishes the label mismatch, not its measured impact on users."
  },
  "current": {
    "evidence": [
      "src/Audience.tsx VoteButton before correction: aria-label Upvote: question.body; visible text selected between Voted and Upvote.",
      "Independent scoped agent review identified the mismatch by reading the implementation."
    ],
    "interpretation": "The implementation used two different labels for the same control, which could make speech input harder to use. This is an implementation choice, not evidence of a Convex defect.",
    "uncertainty": "No speech-input user test was performed. The review establishes the label mismatch, not its measured impact on users.",
    "whatHappened": "Scoped review found that the selected vote button displayed Voted but was announced as Upvote followed by the question."
  }
}
```

### docs/entries/issue-7-nested-closed-layout.json

Source: [preserved input](docs/entries/issue-7-nested-closed-layout.json); live entry: j9702acbkhahqwmh1ye0rjxakh8kxyzr. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Unresolved; integrate predecessor audience fix, remove speaker nesting and add a shared structural regression assertion.",
  "current": "Merged predecessor audience fix; speaker closed story now owns its single page row instead of nesting it inside the decorator. Added global Storybook afterEach assertion rejecting .record .row. All 36 story tests, lint and build pass. Both closed stories rendered at 375 and 1280px: exactly one row, no nested rows or horizontal overflow; inspected desktop captures confirm one continuous margin. Hosted rerun and Nikema visual acceptance still pending."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "Nikema denied two build 13 closed-state snapshots showing the same nested page layout defect.",
    "evidence": [
      "User-provided IMG_2139.png: Questions Closed at 1280px; IMG_2140.png: Speaker Closed And Reopened at 1280px.",
      "src/Audience.stories.tsx Closed and src/Speaker.stories.tsx Intake each insert a row inside the decorator record.",
      "origin/feat/issue-6-audience-votes has closed-story fixes cdcfd77 and bd3f063 absent from this branch.",
      "Prior local run passed 36 stories; it did not assert page layout nesting."
    ],
    "interpretation": "Duplicate page-layout ownership in the story fixtures causes the inset margin and squeezed controls. The stale stacked branch retained the prior audience defect, and the new speaker fixture repeated it.",
    "uncertainty": "These observations establish the fixture defect, not a defect in the live TalkPage. The existing tests were insufficient to catch this visual layout problem."
  },
  "current": {
    "evidence": [
      "User-provided IMG_2139.png: Questions Closed at 1280px; IMG_2140.png: Speaker Closed And Reopened at 1280px.",
      "src/Audience.stories.tsx Closed and src/Speaker.stories.tsx Intake each insert a row inside the decorator record.",
      "origin/feat/issue-6-audience-votes has closed-story fixes cdcfd77 and bd3f063 absent from this branch.",
      "Prior local run passed 36 stories; it did not assert page layout nesting."
    ],
    "interpretation": "Duplicate page-layout ownership in the story fixtures causes the inset margin and squeezed controls. The stale stacked branch retained the prior audience defect, and the new speaker fixture repeated it.",
    "uncertainty": "These observations establish the fixture defect, not a defect in the live TalkPage. The existing tests were insufficient to catch this visual layout problem.",
    "whatHappened": "Nikema denied two build 13 closed-state snapshots showing the same nested page layout defect."
  }
}
```

### docs/entries/issue-8-daylight-saving.json

Source: [preserved input](docs/entries/issue-8-daylight-saving.json); live entry: j97asfvjpqg24fv2qfj4j2crd98kx5s3. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Unresolved; reject nonexistent local times and explain repeated-time behavior.",
  "current": "Added local-field round-trip validation rejecting nonexistent dates/times, explained first occurrence for repeated times, and retained the offset preview. A subprocess test in America/Los_Angeles verified spring-gap rejection, invalid-date rejection and first fall-fold occurrence; all 25 unit/backend and 42 browser story tests passed."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "Scoped review reproduced a nonexistent spring-forward time being silently shifted by the initial parser.",
    "evidence": [
      "src/ClosingTime.tsx initial parser used new Date(draft).getTime().",
      "Scoped reviewer reproduced TZ=America/Los_Angeles: 2027-03-14T02:30 becomes 03:30 PDT / 10:30Z."
    ],
    "interpretation": "The UI relied on JavaScript normalization without checking that the parsed local fields match the input. This is an implementation omission, not evidence of a Convex scheduler problem.",
    "uncertainty": "No real speaker encountered the issue. The preview showed the shifted instant; its ability to prevent user mistakes was not tested."
  },
  "current": {
    "evidence": [
      "src/ClosingTime.tsx initial parser used new Date(draft).getTime().",
      "Scoped reviewer reproduced TZ=America/Los_Angeles: 2027-03-14T02:30 becomes 03:30 PDT / 10:30Z.",
      "Added local-field round-trip validation rejecting nonexistent dates/times, explained first occurrence for repeated times, and retained the offset preview. A subprocess test in America/Los_Angeles verified spring-gap rejection, invalid-date rejection and first fall-fold occurrence; all 25 unit/backend and 42 browser story tests passed."
    ],
    "interpretation": "The UI relied on JavaScript normalization without checking that the parsed local fields match the input. This is an implementation omission, not evidence of a Convex scheduler problem.",
    "uncertainty": "No real speaker encountered the issue. The preview showed the shifted instant; its ability to prevent user mistakes was not tested.",
    "whatHappened": "Scoped review reproduced a nonexistent spring-forward time being silently shifted by the initial parser."
  }
}
```

### docs/entries/issue-8-test-clock.json

Source: [preserved input](docs/entries/issue-8-test-clock.json); live entry: j974s6qp79hw73pq9etx3zpa358kxghr. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Unresolved; keep test time monotonic and place the overdue stale-job check at the end.",
  "current": "Moved the overdue stale-job assertion to the end of the test with time advancing only forward. All 25 unit/backend tests pass, including rejection of an obsolete revision when both old and current deadlines have passed. The exact internal clock behavior remains unestablished."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "A strengthened regression test failed when it tried to reuse a timestamp after rewinding the fake clock.",
    "evidence": [
      "npm test: 24 passed, one failed at convex/talks.test.ts:355 after vi.setSystemTime(realNow).",
      "Failure came from the future-time validation in talks:setClosingTime."
    ],
    "interpretation": "The test mixed forward and backward time travel in a stateful Convex test context. Keeping time monotonic should avoid depending on rewind behavior.",
    "uncertainty": "The exact clock behavior inside convex-test has not been established. This failure does not establish a production scheduling defect."
  },
  "current": {
    "evidence": [
      "npm test: 24 passed, one failed at convex/talks.test.ts:355 after vi.setSystemTime(realNow).",
      "Failure came from the future-time validation in talks:setClosingTime.",
      "Moved the overdue stale-job assertion to the end of the test with time advancing only forward. All 25 unit/backend tests pass, including rejection of an obsolete revision when both old and current deadlines have passed. The exact internal clock behavior remains unestablished."
    ],
    "interpretation": "The test mixed forward and backward time travel in a stateful Convex test context. Keeping time monotonic should avoid depending on rewind behavior.",
    "uncertainty": "The exact clock behavior inside convex-test has not been established. This failure does not establish a production scheduling defect.",
    "whatHappened": "A strengthened regression test failed when it tried to reuse a timestamp after rewinding the fake clock."
  }
}
```

### docs/entries/issue-9-history-boundary.json

Source: [preserved input](docs/entries/issue-9-history-boundary.json); live entry: j974kvt6d1w2yw01pwtsec30rd8kwgvv. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Not fixed yet; align the public boundary with string IDs while retaining local schema ID validation.",
  "current": "Kept table IDs typed within the component and used strings in the component return validator. Development deployment and component typecheck now pass."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "The first history wrapper failed TypeScript validation because its component ID was typed as a host-local ID.",
    "evidence": [
      "npx convex codegen: TS2322 at convex/buildLog.ts history handler; entryId string not assignable to Id<entries>.",
      "Existing entryValidator already exposes component document IDs as strings."
    ],
    "interpretation": "The shared storage/public validator carried a component-local ID type across the app boundary.",
    "uncertainty": "This was a development typecheck failure, not an observed user-facing data failure. No claim is made that the installed docs caused the mistake."
  },
  "current": {
    "evidence": [
      "npx convex codegen: TS2322 at convex/buildLog.ts history handler; entryId string not assignable to Id<entries>.",
      "Existing entryValidator already exposes component document IDs as strings."
    ],
    "interpretation": "The shared storage/public validator carried a component-local ID type across the app boundary.",
    "uncertainty": "This was a development typecheck failure, not an observed user-facing data failure. No claim is made that the installed docs caused the mistake.",
    "whatHappened": "The first history wrapper failed TypeScript validation because its component ID was typed as a host-local ID."
  }
}
```

### docs/entries/issue-9-review-history.json

Source: [preserved input](docs/entries/issue-9-review-history.json); live entry: j971xmcpysxpa31sr336tpgb658kx61g. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Not fixed yet; preparing append-only response history and evidence-labeled recovery of the observed request.",
  "current": "Added append-only response history, preserved existing saved responses, and recovered the one captured earlier request with explicit provenance. Current approval remains unchanged."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "Nikema asked why her explanation request disappeared after she approved the account.",
    "evidence": [
      "Public dev query captured explain-more at 1797000270408 on revision 1 of j9702acbkhahqwmh1ye0rjxakh8kxyzr, note: Is this fixed now for future builds?",
      "Subsequent public query returned only clear-and-fair at 1797000600578 with an empty note.",
      "entries.respond patched the single reviewResponse field; schema had no review history table."
    ],
    "interpretation": "The initial data model represented current status only, omitting the review conversation that matters to this experiment.",
    "uncertainty": "Only the specific earlier response captured in this conversation can be recovered confidently. Other overwritten responses may be unrecoverable; no history should be invented."
  },
  "current": {
    "evidence": [
      "Public dev query captured explain-more at 1797000270408 on revision 1 of j9702acbkhahqwmh1ye0rjxakh8kxyzr, note: Is this fixed now for future builds?",
      "Subsequent public query returned only clear-and-fair at 1797000600578 with an empty note.",
      "entries.respond patched the single reviewResponse field; schema had no review history table."
    ],
    "interpretation": "The initial data model represented current status only, omitting the review conversation that matters to this experiment.",
    "uncertainty": "Only the specific earlier response captured in this conversation can be recovered confidently. Other overwritten responses may be unrecoverable; no history should be invented.",
    "whatHappened": "Nikema asked why her explanation request disappeared after she approved the account."
  }
}
```

### docs/entries/issue-9-review-status.json

Source: [preserved input](docs/entries/issue-9-review-status.json); live entry: j97431jr099c0b4c977mv2kzdh8kwd4k. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Not fixed yet. The backend revision guard remains in place; the observed failure concerns client feedback.",
  "current": "Tied success feedback to the submitted packet revision. The deferred-save/revision/acknowledgment regression now passes, as do all 49 Chromium Storybook interaction/accessibility tests and 25 unit/backend tests. No live owner review was performed; the timing reproduction remains synthetic."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "An old review save could display Saved as reviewed after a newer packet arrived and was acknowledged, even though that newer packet had no selected response.",
    "evidence": [
      "src/ReviewControls.stories.tsx RevisionDuringSave: initial Chromium run had 6 passing stories and this one failing.",
      "The failing assertion found <p role=status>Saved as reviewed.</p> after the synthetic deferred request completed.",
      "ReviewControls set success text after await respond without associating it with a packet revision."
    ],
    "interpretation": "The client success message was not tied to the revision that was submitted. A delayed completion could therefore describe an older packet while a newer one was displayed.",
    "uncertainty": "Reproduced with a synthetic deferred callback, not a live owner session. This does not establish an unauthorized backend review; the server checks revisions. Real network timing frequency is unknown."
  },
  "current": {
    "evidence": [
      "src/ReviewControls.stories.tsx RevisionDuringSave: initial Chromium run had 6 passing stories and this one failing.",
      "The failing assertion found <p role=status>Saved as reviewed.</p> after the synthetic deferred request completed.",
      "ReviewControls set success text after await respond without associating it with a packet revision."
    ],
    "interpretation": "The client success message was not tied to the revision that was submitted. A delayed completion could therefore describe an older packet while a newer one was displayed.",
    "uncertainty": "Reproduced with a synthetic deferred callback, not a live owner session. This does not establish an unauthorized backend review; the server checks revisions. Real network timing frequency is unknown.",
    "whatHappened": "An old review save could display Saved as reviewed after a newer packet arrived and was acknowledged, even though that newer packet had no selected response."
  }
}
```

### docs/entries/issue-9-stale-question-feedback.json

Source: [preserved input](docs/entries/issue-9-stale-question-feedback.json); live entry: j978qe03mn0zqk8yfbv7drnx5d8kyck8. matched by feature and task.

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "During the phone check, the interface misleadingly showed a sent message while questions were closed.",
    "evidence": [
      "Nikema reported this during the physical iPhone Comet check; voting while closed and reopening worked.",
      "src/Audience.tsx only clears success feedback when a valid submission starts, not when editing a new draft or closing intake.",
      "SuccessDoesNotDescribeNextDraft failed before the fix because Question sent remained after closure; it passes after the fix, including blocked keyboard submission, preserved draft, reopening, and editing the next draft.",
      "Cleared stale success feedback on edits and intake transitions, and placed explicit closed/draft-not-sent feedback below the submit button. Nikema confirmed the corrected message on iPhone Comet. The regression test reproduces the original stale success and passes after the fix."
    ],
    "interpretation": "Stale feedback from the previous successful submission can be mistaken for confirmation of the current draft.",
    "uncertainty": "The original exact phone interaction was not directly observed. The corrected closed-state message was verified by Nikema; no closed-intake backend acceptance is claimed."
  },
  "current": {
    "evidence": [
      "Nikema reported this during the physical iPhone Comet check; voting while closed and reopening worked.",
      "src/Audience.tsx only clears success feedback when a valid submission starts, not when editing a new draft or closing intake.",
      "SuccessDoesNotDescribeNextDraft failed before the fix because Question sent remained after closure; it passes after the fix, including blocked keyboard submission, preserved draft, reopening, and editing the next draft.",
      "Cleared stale success feedback on edits and intake transitions, and placed explicit closed/draft-not-sent feedback below the submit button. Nikema confirmed the corrected message on iPhone Comet. The regression test reproduces the original stale success and passes after the fix."
    ],
    "interpretation": "Stale feedback from the previous successful submission can be mistaken for confirmation of the current draft.",
    "uncertainty": "The original exact phone interaction was not directly observed. The corrected closed-state message was verified by Nikema; no closed-intake backend acceptance is claimed.",
    "whatHappened": "During the phone check, the interface misleadingly showed a sent message while questions were closed."
  }
}
```

### docs/entries/issue-9-voiceover-confirmation.json

Source: [preserved input](docs/entries/issue-9-voiceover-confirmation.json); live entry: j97bpxngv5ae58paf85rj787fd8kyy8q. matched by feature and task.

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "The successful submission was visible but its confirmation was not heard during the VoiceOver test.",
    "evidence": [
      "Nikema reported the question appeared on the Mac but Question sent was not spoken.",
      "AskForm calls input.focus() when the request settles, at the same time as updating the status message.",
      "SubmissionDoesNotStealFocus failed before the fix: Continue reading was expected to retain focus, but the textarea received focus when submission completed.",
      "Removed forced textarea focus on request completion and explicitly declared the persistent status region polite and atomic. Nikema confirmed Question sent was spoken after refreshing Safari, then confirmed question-specific upvote labels and voted/unvoted state with VoiceOver."
    ],
    "interpretation": "Forced focus may compete with the polite announcement. The current status role already implies a polite live region; explicit attributes and preserving focus are a compatibility change, not proof of a missing role.",
    "uncertainty": "The physical results are user-reported. The test reproduced focus theft, but cannot prove it was the sole reason VoiceOver omitted the original confirmation. Exact device and browser versions were not collected."
  },
  "current": {
    "evidence": [
      "Nikema reported the question appeared on the Mac but Question sent was not spoken.",
      "AskForm calls input.focus() when the request settles, at the same time as updating the status message.",
      "SubmissionDoesNotStealFocus failed before the fix: Continue reading was expected to retain focus, but the textarea received focus when submission completed.",
      "Removed forced textarea focus on request completion and explicitly declared the persistent status region polite and atomic. Nikema confirmed Question sent was spoken after refreshing Safari, then confirmed question-specific upvote labels and voted/unvoted state with VoiceOver."
    ],
    "interpretation": "Forced focus may compete with the polite announcement. The current status role already implies a polite live region; explicit attributes and preserving focus are a compatibility change, not proof of a missing role.",
    "uncertainty": "The physical results are user-reported. The test reproduced focus theft, but cannot prove it was the sole reason VoiceOver omitted the original confirmation. Exact device and browser versions were not collected.",
    "whatHappened": "The successful submission was visible but its confirmation was not heard during the VoiceOver test."
  }
}
```

### docs/entries/share-story-origin.json

Source: [preserved input](docs/entries/share-story-origin.json); live entry: j97413qgkha3qhyzdtb4vgysws8kxm83. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Unresolved; supply a stable synthetic origin in the story while retaining the current window origin as the production default.",
  "current": "ShareTalk accepts an optional origin, defaulting to window.location.origin. The Share story supplies https://ask-the-room.example and verifies both displayed URL and clipboard payload. All28 Chromium stories, lint/typecheck, app build and static Storybook build passed. Hosted review remains pending; this does not establish every snapshot difference or visual acceptance."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "PR19 has no unresolved review threads. Its Chromatic job completed tests but requires review of Share at both widths. The story renders a URL containing the host serving that build.",
    "evidence": [
      "Build22 CI log: 56/56, 2 changes need review, Create > Share at1280px and375px, exit1.",
      "src/Talks.tsx ShareTalk constructs the visible URL and clipboard text from window.location.origin; src/Talks.stories.tsx provides only code ABC234.",
      "Published Storybook hosts differ: build20 uses 6b1b73f36de237ade34ff4b2-mjpsreggwp.chromatic.com; build22 uses 6b1b73f36de237ade34ff4b2-qesofchhch.chromatic.com."
    ],
    "interpretation": "The story's displayed URL varies with its host, which can create irrelevant visual differences. A fixed synthetic origin makes the fixture deterministic without changing normal app links.",
    "uncertainty": "The CI log does not expose screenshot pixels. The hostname dependency is established by code, but it is not proven to be the only difference in the two pending snapshots. Human visual acceptance remains required."
  },
  "current": {
    "evidence": [
      "Build22 CI log: 56/56, 2 changes need review, Create > Share at1280px and375px, exit1.",
      "src/Talks.tsx ShareTalk constructs the visible URL and clipboard text from window.location.origin; src/Talks.stories.tsx provides only code ABC234.",
      "Published Storybook hosts differ: build20 uses 6b1b73f36de237ade34ff4b2-mjpsreggwp.chromatic.com; build22 uses 6b1b73f36de237ade34ff4b2-qesofchhch.chromatic.com."
    ],
    "interpretation": "The story's displayed URL varies with its host, which can create irrelevant visual differences. A fixed synthetic origin makes the fixture deterministic without changing normal app links.",
    "uncertainty": "The CI log does not expose screenshot pixels. The hostname dependency is established by code, but it is not proven to be the only difference in the two pending snapshots. Human visual acceptance remains required.",
    "whatHappened": "PR19 has no unresolved review threads. Its Chromatic job completed tests but requires review of Share at both widths. The story renders a URL containing the host serving that build."
  }
}
```

### docs/entries/speaker-draft-session.json

Source: [preserved input](docs/entries/speaker-draft-session.json); live entry: j97avhe5r6c1bbzb0mw7eh0f0h8kxebp. matched by feature and task.

**resolution** (original → current):

```json
{
  "field": "resolution",
  "original": "Not yet validated. Keep the form mounted across the authentication gate and test the transition.",
  "current": "Kept CreateTalkForm mounted and inactive while the authentication gate is shown. A passing Storybook browser interaction test hides and restores the form and confirms the title remains. All 14 story checks, lint, and frontend build passed. This validates UI state retention, not real token expiry timing."
}
```

**reviewPacket** (original → current):

```json
{
  "field": "reviewPacket",
  "original": {
    "whatHappened": "Independent review found that losing a session while drafting a talk would discard the title.",
    "evidence": [
      "Initial src/Talks.tsx stored title in CreateTalkForm useState and rendered that component only in the truthy viewer branch.",
      "The existing failure story covered a rejected creation call, but not an authentication-state transition."
    ],
    "interpretation": "The implementation preserved input after mutation rejection but missed the separate form-unmount path. This is a UI state-lifetime oversight; there is no evidence of ignored Convex instructions.",
    "uncertainty": "Found by code inspection, not a live expired-session reproduction. A browser story can check the mount/state transition but does not prove token expiry timing."
  },
  "current": {
    "evidence": [
      "Initial src/Talks.tsx stored title in CreateTalkForm useState and rendered that component only in the truthy viewer branch.",
      "The existing failure story covered a rejected creation call, but not an authentication-state transition."
    ],
    "interpretation": "The implementation preserved input after mutation rejection but missed the separate form-unmount path. This is a UI state-lifetime oversight; there is no evidence of ignored Convex instructions.",
    "uncertainty": "Found by code inspection, not a live expired-session reproduction. A browser story can check the mount/state transition but does not prove token expiry timing.",
    "whatHappened": "Independent review found that losing a session while drafting a talk would discard the title."
  }
}
```


## Issue #13 local pending observations

These observations are saved locally, unreviewed, and are not part of the 35-record
production export or its counters. No production additions or resolutions were written.

- [Export dependency preflight](docs/entries/pending/issue-13-export-dependencies.json):
  initial export failed because the fresh worktree lacked dependencies. npm ci and
  the production export/verifier subsequently passed. Original input is preserved;
  this local validation does not claim an entries:resolve call.
- [Recorder quality preflight](docs/entries/pending/issue-13-recorder-quality.json):
  1920×1080 encoded output has soft small text, no audio, and decode timestamp
  warnings. Unresolved; raw recorder check is not final footage.

Full observed checks and limits: [rehearsal record](docs/video/issue-13/rehearsal.md).

## Issue #13 capture and assembly follow-up

Three further local observations are preserved unreviewed, outside production
counters: [stale locator](docs/entries/pending/issue-13-capture-locator.json),
[missing render filter](docs/entries/pending/issue-13-render-filter.json), and
[caption overlap](docs/entries/pending/issue-13-caption-overlap.json). Fresh
snapshots enabled the single third submission; image overlays rendered; corrected
caption timings passed both sidecar and embedded-track checks. Native-width
captures and 30fps normalization produced a readable, clean-decoding final export.
These are locally observed resolutions, not entries:resolve calls or owner reviews.

The approved dedicated talk is closed with three labeled questions and one vote.
Public evidence still matches 35 records, nine reviews and 11 history events.
The delivered 2:41 video uses Nikema’s authorized existing ElevenLabs voice clone.
Full limits and artifact paths: [delivery record](docs/video/issue-13/delivery.md).
Nikema selected local downloadable delivery; no distribution occurred.
