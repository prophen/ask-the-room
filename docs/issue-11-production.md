# Issue #11 — production release preparation

Prepared December 11, 2026 (America/Los_Angeles); completed December 12.
Backend/frontend deployment, evidence import, known-owner setup and production
acceptance are complete. See [final acceptance](issue-11-acceptance.md).

The sections below retain the chronological preparation/execution record. Earlier
pending states and initial import/provisioning commands are historical, not a
current checklist. Do not repeat the import, recreate the owner or overwrite
production reviews. Use [the issue #12 runbook](issue-12-release.md) for the next
release.
Issue: https://github.com/prophen/ask-the-room/issues/11.

## Targets and selected hosting

MCP status in this worktree confirmed these targets. Production metadata initially reported no tables or functions. The approved
backend/frontend deployment subsequently succeeded; the public-only evidence import also completed after separate approval. No
owner provisioning or environment-secret operation was executed.

| Environment | Backend | Frontend | Status |
| --- | --- | --- | --- |
| Development | https://posh-toucan-669.convex.cloud | https://posh-toucan-669.convex.site | Deployed and hosted smoke passed |
| Production | https://beaming-pika-848.convex.cloud | https://beaming-pika-848.convex.site | Deployed; public route smoke passed; evidence/auth acceptance pending |

Selected `@convex-dev/static-hosting` 0.2.2, locked in package-lock.json. Its root
component mount owns `/`; hypothetical app HTTP routes live under `/api`.
There are no existing app HTTP routes to relocate. Current username/password
Auth 2.1 uses Convex functions, not root OAuth callbacks. Future providers must
reassess their callback paths. No additional hosting account or DNS change is needed.
The SPA fallback supports `/t/:code`, `/t/:code/speaker`, `/build-log` and `/start`.
Missing assets with extensions return 404. HTML revalidates; hashed assets cache.
Uploads publish atomically; backend deployment and frontend publication are still
separate operations and must remain compatible during that interval.

Installed documentation read: Convex `what-to-use-when.md`, `components/using.mdx`,
`production/hosting/hosting.mdx`, `production/hosting/custom.mdx`,
`production/environment-variables.mdx`, `auth/convex-auth/getting-started.mdx`,
`auth/convex-auth/methods/username-password.mdx`, `database/import-export/import.mdx`;
static-hosting README and integration setup/deployment sections. CLI help read for
run/export/import. Repository scope/evidence/design and issue #9/#10 records read.
The deployment guard skill was applied. No claim of an AI-files-and-MCP-only
controlled baseline is made.

## Configuration and deliberate ownership

Keep `.env.local` selecting dev. `.env.production.example` contains only public
production values; an optional `.env.production.local` copy is ignored by Git.
The hosting CLI resolves the target and supplies VITE_CONVEX_URL to its build.
Do not upload an old dev `dist/` using skip-build. Do not copy dev accounts,
sessions, signing keys, talks, questions or votes into production.

Auth 2.1's installed setup docs state that each deployment signs its own tokens;
no signing-secret environment setup is required for this username/password method.
Production accounts and frontend-origin browser storage are separate from dev.
New accounts remain owner=false. Talk ownership never grants build-log ownership.

Only provision Nikema, using credentials supplied via `request_secret` with file
delivery after approval. Never use an arbitrary signup or reset an existing account.
The provisioning script fails on an existing username rather than granting that
account ownership. If the username already exists, stop and establish the existing
account's identity before any administrator role grant. The script's environment
acknowledgment is a misuse guard, not a replacement for human approval.

```sh
# Only after explicit approval of owner creation on beaming-pika-848:
APPROVED_OWNER_TARGET=beaming-pika-848 node --env-file=.env.production.local scripts/provision-owner.mjs "$OWNER_USERNAME_FILE" "$OWNER_PASSWORD_FILE" beaming-pika-848
```

The script ties HTTP signup and internal role assignment to the same explicit
deployment, rejects deploy-key overrides, and suppresses credential/token output.
Failures can leave a non-owner account; inspect state before retrying. Successful
creation, sign-in and session revocation still need verification on production.

## Release sequence — requires approval before execution

1. Confirm branch commit and clean checkout, `npm ci`, `npm test`, `npm run lint`,
   and build. Recheck MCP target metadata; reject unexpected CONVEX_DEPLOY_KEY.
   Inspect production schema/data state with separately authorized read access.
   If any production data exists, obtain approval for a private backup first;
   never overwrite it on the assumption this is an empty first release.
2. Announce production `beaming-pika-848` and obtain explicit approval to deploy
   this backend and upload this frontend. Run `npm run deploy -- --spa`. This
   invokes the installed hosting CLI's production build/deploy/upload flow.
   An equivalent split is `npx convex deploy`, then `npm run hosting:prod`.
   Check printed project/URLs before proceeding. No automated production workflow
   was added; existing PR CI cannot publish production.
3. Publish only the public buildLog evidence, preserving current decisions,
   revisions and append-only history. Refresh dev export and verify immediately
   before preparing the archive, with no concurrent review edits:

   ```sh
   npm run log:export
   node --env-file=.env.local scripts/verify-build-log-export.mjs
   python3 scripts/prepare-production-log.py /private/path/build-log.zip
   ```

   The generator writes only `entries`, `reviewHistory`, `causeCounts`, retains
   entry/history IDs and checks counts/references. It neither imports nor copies
   auth tables. Inspect the public notes before publishing. After confirming the
   production component is empty and obtaining explicit import approval:

   ```sh
   npx convex import --deployment beaming-pika-848 --component buildLog /private/path/build-log.zip
   ```

   Do not add `--replace`, `--replace-all` or `--append` to bypass a conflict.
   This archive has been structurally checked, not yet imported into production.
   Cross-deployment ID preservation is documented by Convex; validate actual
   entries, every history page and counts after import before declaring success.
   Stop dev review activity during cutover; production becomes the authoritative
   review store after parity is established. Do not later overwrite production
   decisions with a stale dev export.
4. Provision the known owner as above, under separate explicit approval.
5. Authorize synthetic production test accounts/talks and execute the acceptance
   matrix below. Do not approve real findings as test data. Use a clearly labeled
   synthetic finding for an owner write only if explicitly included in approval;
   preserve that test's history or keep owner write verification as a human step.
6. Record actual URLs, commit, deployment ID, checks and remaining limits here.
   Only then call the production launch complete. Issues #12–#14 and npm publication
   remain outside this change.

## Observed preparation checks

- `npm ci`, 27 unit/backend tests, lint/typecheck, app build passed.
- `npx convex dev --once --typecheck-components`: installed staticHosting on
  verified dev posh-toucan-669. `npm run hosting:dev` published deployment
  `b3115bfb-6ed9-4844-8b96-1c2955e5e89a` with three assets.
- Shared preview in an incognito profile rendered hosted `/build-log` signed out:
  26 records, two reviewed, no owner write controls. No console errors reported.
- Browser GET checks: `/`, `/build-log`, `/t/P7TMNK`, `/t/P7TMNK/speaker` returned
  200 HTML with the root shell and `public, max-age=0, must-revalidate`.
  `/missing.js` returned 404. Direct audience navigation rendered the existing
  closed test talk; direct speaker navigation rendered its sign-in gate.
  These are dev route checks, not production auth or phone acceptance.
- `node --env-file=.env.local scripts/check-release-access.mjs`: public log read
  succeeded, anonymous review denied with the expected owner error, internal
  role endpoint inaccessible through the public client. It uses a nonexistent
  finding ID and does not write review decisions.
- Four provisioning guard cases rejected unknown deployment, URL mismatch,
  deploy-key override and missing production acknowledgment before credential
  reads/network. Successful production owner setup has not been exercised.
- Existing issue #9 user-reported iPhone Comet/Safari and Safari VoiceOver checks
  remain in `issue-9-acceptance.md`; this work neither repeats nor upgrades them
  to production evidence. Design and UI source are unchanged.

## Production acceptance still required

| Check | Required evidence |
| --- | --- |
| Direct navigation and reload | All three required routes load from production origin; assets come from that release and backend URL is production |
| Public log | Signed-out and separate profile can read entries/history; counts and decisions match the cutover snapshot |
| Auth lifecycle | Real username/password sign-in, reload retains session, sign-out removes controls; dev session grants no production access |
| Ownership | Anonymous and second signed-in speaker cannot moderate another talk or review log; new account owner=false; known owner alone sees review controls |
| Audience/speaker | Phone plus separate browser submit, live update, vote/unvote, answer/hide, close/reopen; closed intake preserves draft and voting |
| Owner write | Known owner saves an explicitly authorized synthetic decision; no real finding approved by an agent |
| Accessibility | Production phone/Safari/VoiceOver smoke, clearly marked user-reported if performed by Nikema |

After launch, run `VITE_CONVEX_URL=https://beaming-pika-848.convex.cloud node scripts/check-release-access.mjs`
under the production test approval. This checks public access and expected-denied
writes only; it does not replace browser/phone or positive owner-write checks.

## Dependency release impact

`issue-11-dependency-audit.json` records five moderate npm audit findings, all in
the development ESLint chain: @convex-dev/eslint-plugin → @typescript-eslint
parser/utils/typescript-estree → minimatch. The two advisories are globparts
amplification (GHSA-g3hv-75wg-m249) and escape matching (GHSA-c859-jr93-m5j4).
Audit reports no automatic compatible fix. This change keeps the locked versions
rather than forcing a major transitive override without upstream compatibility.
The concrete exposure is lint tooling processing repository inputs/patterns;
these packages are not runtime dependencies or served application modules.
Untrusted source/patterns can still affect CI/tooling; zero runtime advisories
is not a full security audit. `npm audit --omit=dev` reports zero vulnerabilities
in `issue-11-runtime-audit.json`, including static-hosting. Recheck before release
if dependencies change. This documented dev-tooling risk does not block the
prepared runtime release; no vulnerability is claimed fixed.

## Rollback

Keep the previous known-good release commit and built asset archive privately
before each subsequent deploy. Rebuild from that commit with the production URL
and redeploy compatible backend plus frontend under fresh production approval.
The hosting component garbage-collects older assets, so rollback requires
re-uploading them; do not rely on old deployment IDs. A failed upload leaves the
previous frontend active, but a successful backend push may already have changed
server code. Validate compatibility and deep links after rollback.

This first launch has no verified prior hosted production version. If it fails,
do not advertise it; repair forward or deploy a reviewed maintenance frontend.
Code rollback does not undo user data or review decisions. Restore a private
production backup only under separate explicit approval after assessing writes
since backup; never restore a whole dev backup or discard review history.

## Build-log discipline

Started with 25 entries, two reviewed, no queued explain-more requests and three
historical decisions. Logged the owner-target inspection finding before fixing,
then recorded its observed guard validation through entries:resolve. It remains
unreviewed. BUILD_LOG.md and the public snapshot are refreshed; original input
is retained in docs/entries/issue-11-owner-target.json. No review response was
submitted. Optional finding review remains “This is clear and fair,” “Explain
this more,” or “Leave it unresolved.” PR/visual approval is not finding review.


## Approved deployment execution

Nikema explicitly approved the prepared backend/frontend deployment in chat.
Deployed application source: `fcb84a5f0c03fb8997b7b68dcae7667f98f658fa`.
Production target was reconfirmed by MCP status as `beaming-pika-848`; table
metadata was empty and functionSpec returned [] before deployment. No deploy
key override was present.

First `npm run deploy -- --spa` exited before pushing because plain pipes could
not answer the CLI's production confirmation. Logged before rerunning in a PTY
and answering the already-authorized prompt. Backend push then succeeded,
installing auth, authPassword/rateLimiter, authUsername, buildLog and staticHosting.
Frontend build passed with the production backend URL.

The first upload failed with `ERR_SSL_SSL/TLS_ALERT_BAD_RECORD_MAC`, after which
the CLI reported cleaning up two uploaded files. Logged before retrying only
`npm run hosting:prod`. Retry succeeded with hosting deployment
`c8cc3617-93f8-4435-ad98-0ed5f29b63f7`. The transport root cause remains unknown;
successful retry does not establish a cause. Both findings remain unreviewed.

Observed in the shared incognito browser: production `/build-log` renders without
sign-in and shows zero entries. Browser GETs of `/`, `/build-log`, `/t/ABC123`
and `/t/ABC123/speaker` return 200 HTML with the SPA root; `/missing.js` returns
404. The served JavaScript contains the production backend URL and not the dev
backend URL. ABC123 is a route probe, not an existing production talk or a Q&A
flow test. Public backend list returned an empty completed page and viewer=null.
No production account, review decision or synthetic talk was created.

Next approval: import the refreshed public-only buildLog archive into the empty
production component, preserving decisions/history. Owner setup and synthetic
production flow verification remain separately gated as described above.


## Approved public evidence import

Nikema explicitly approved importing the 28 entries, both existing approvals and
all three history events. Before import, the archive matched the saved snapshot
and fresh dev public queries exactly; production list/counts were empty.
`convex import --deployment beaming-pika-848 --component buildLog` imported
40 documents: 28 entries, three history events, nine counters. No replace/append
flag, auth table, credential or account was included.

Fresh paginated production reads matched every entry and history object, including
IDs, creation times, current decisions, packet revisions, notes and provenance;
counts matched exactly. Machine evidence: `issue-11-import-results.json`.
The signed-out production browser now displays 28 entries and two reviewed.
Production is now the authoritative review store. The committed snapshot's dev
source identifies the cutover source; do not overwrite later production reviews
with another dev import.

During this work Nikema reported stale landing-page text saying only part of the
app worked. Confirmed it in the production browser and source, and recorded
`entries/issue-11-landing-copy.json` before editing. The introduction now describes
joining/starting talks; the old Works now label is replaced with build provenance.
The app build and existing Home Storybook accessibility/interaction check pass.
This copy change is prepared locally, with production publication pending fresh
approval. The finding remains local and unreviewed, pending authorization to add
it to the production log; it is not included in the 28-entry import. The original
input is preserved, and BUILD_LOG.md includes its pending-publication note.


## Approved landing-copy publication

Nikema approved publishing the corrected frontend and adding the unreviewed
finding. Published frontend commit `1e0025a41f799814abe6e2a5e437906174b70649`
as hosting deployment `2b84df70-9e54-4c60-a80c-4d5f6ffe37a7` on beaming-pika-848.
The production browser confirmed the new joining/starting introduction and build
provenance label; neither the old partial-build sentence nor Works now remains.
Build/typecheck passed during upload. No backend code deployment was needed.

Added finding `j972thwewap7zbrymcs63s35718ky0tz`, then recorded the observed
resolution with entries:resolve after browser validation. It remains unreviewed.
Refreshed the portable snapshot from production, now the authoritative source.
`npm run log:export` now reads the public production configuration rather than
the dev selector; verify with:

```sh
node --env-file=.env.production.example scripts/verify-build-log-export.mjs
```

The earlier dev-export/import commands describe the completed initial cutover;
do not replay them against production or overwrite subsequent review decisions.
Original finding inputs remain unchanged. Owner provisioning and full production
auth/Q&A/phone acceptance are still pending; copy publication does not prove them.


## Production acceptance follow-up

Owner provisioning and API authorization/Q&A checks now pass; Nikema reported
passing owner browser sign-in/reload/sign-out/sign-in. See
[issue-11-acceptance.md](issue-11-acceptance.md) for observed checks, test-driver
failures, synthetic fixtures, cleanup and remaining phone/separate-browser result.
This later evidence supersedes the earlier pending-owner status without erasing it.


## Final production acceptance

Nikema reported all phone/separate-browser checks passed for 67EVAL: submit/live
updates, vote/unvote, answer/hide, close/reopen, draft preservation and voting while
closed. Along with her owner lifecycle report and the agent's API checks, this
completes issue #11 acceptance. See issue-11-acceptance.md for evidence classes and
limits; no production VoiceOver, load-test or exhaustive security claim is made.
