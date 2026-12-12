# Issue #12 — sample and release guide

Prepared December 12, 2026. Production remains beaming-pika-848; verified dev is
posh-toucan-669. MCP status confirmed both after this fresh worktree's ignored
`.env.local` was configured; the initial status call reported a missing selector
(the previously recorded worktree-configuration limitation). No deployment key
override was present. No production mutation, deployment, account creation,
role grant, credential reset or finding review occurred in this thread.

The sample backend is deployed and seeded on **dev only**. Production public
`talks:getByCode` returned null for SAMPLE. Production home/build-log/repository
links returned HTTP 200. The production sample cannot be advertised as ready
until the approval steps below are completed. No #13 video or #14 case study work.

## Sample contract

- `sample:setup` is internal, takes the existing known owner's `speakerId`, and
  refuses users without owner=true. It never creates users or grants roles.
- In one transaction, it reserves SAMPLE, creates a marked sample talk, inserts
  five labeled invented questions (four unanswered, one answered-state example),
  and stores their IDs in a bounded `samples` manifest. All initial vote counts
  are zero; no fake votes or evidence findings are inserted.
- Repeating setup returns the same code without changing moderation, content,
  votes or timestamps. A preexisting SAMPLE without the matching manifest causes
  refusal, never takeover. A different speaker cannot replace the existing one.
- `sample:reset` takes no talk ID or code. It checks the manifest, talk marker,
  code, and each seeded question's talk/author before writing. Missing or
  mismatched data aborts atomically. It restores the sample title, opens intake,
  cancels its scheduled closure, and restores only seeded text/status.
- Reset preserves every question ID, visitor question, vote row/count, other talk,
  account, role, and evidence record/history. Repeated resets produce the same
  visible baseline without duplicates; timestamps and closure revision advance
  to invalidate stale scheduled jobs. It is not an empty-room reset. A hidden
  seeded question becomes visible again; visitor moderation is unchanged.
- There is no public reset button. Public clients can discover only the code and
  use ordinary Q&A operations. The home link appears only when discovery resolves
  a marked sample. Loading/unavailable states keep ordinary join/start usable.
- The sample title, every seeded body and the talk notice explain fabrication.
  The answered example does not claim an actual answer was given. Subsequent
  visitor activity is public; the known owner can moderate it normally. Visitors
  should create their own talk to try speaker controls.

## Setup and reset

After deploying to a verified development target, use its **existing** owner ID
from administrator inspection; IDs differ across deployments. Never copy a dev
ID to production, promote a signup, or retrieve credentials from an old thread.

```sh
# Development example; replace the placeholder with the verified dev owner ID.
npx convex run --deployment posh-toucan-669 sample:setup '{"speakerId":"VERIFIED_DEV_OWNER_ID"}'
# Non-destructive presentation reset of this deployment's sample only:
npx convex run --deployment posh-toucan-669 sample:reset '{}'
```

For a new installation without a deliberately assigned owner, ordinary talk
creation still works and the sample stays unavailable. Owner provisioning is a
separate administrative action; see the hosting runbook and do not rerun its
historical provisioning command against this project's existing owner.

## Production actions awaiting explicit approval

The convex-deploy-guard skill requires a fresh explicit yes per production action.
This is a prepared proposal, not authorization to run these commands.

1. Review/merge this PR and recheck the current production target, deployed assets,
   latest main and public review queue. Production is authoritative for evidence.
   Inspect SAMPLE and the existing known-owner user ID via authorized admin reads.
   Confirm no conflicting sample; do not change existing fixture talks (67EVAL,
   YR95RK, 8858Q6, XJ92R3, MHJ32J). Preserve existing evidence and history.
2. Approve deploying the additive sample schema/functions and publishing the
   updated frontend on **beaming-pika-848**. With `.env.local` still selecting dev
   and no deploy-key override, `npm run deploy -- --spa` uses the hosting CLI's
   production build/deploy/upload flow. Verify its printed target before
   confirming. Do not skip the build or upload a dev-built dist directory.
3. Approve creation of only SAMPLE and its five seeded questions under the
   existing production owner. No account or role operation:

   ```sh
   npx convex run --deployment beaming-pika-848 sample:setup '{"speakerId":"VERIFIED_PRODUCTION_OWNER_ID"}'
   ```

   Production reset, if later wanted, is a separately approved action:
   `npx convex run --deployment beaming-pika-848 sample:reset '{}'`.
4. Approve adding the two unreviewed real findings in `docs/entries/pending/`
   through the component's `entries:add`, then recording validated resolutions
   with `entries:resolve`. Inspect for existing feature/task matches first;
   `add` is not idempotent. Keep original JSON unchanged and do not approve a
   finding on the owner's behalf. Do not re-import the dev snapshot or rerun
   old finding additions.
5. Verify home → sample navigation, direct navigation/reload, labels, question
   submission, vote/unvote, and the existing speaker/sign-in flow. Record browser
   and device evidence separately. Verify preserved icons/share image, production
   backend URL, signed-out build-log reads and unchanged review history. A 200
   SPA response alone is not functional acceptance.
6. Refresh the public evidence export, update the README's pending sample status
   only after verification, and record deployment IDs/results here. Keep #12 open
   until its production discovery acceptance criterion is observed.

A frontend upload can fail after a successful backend push. The old frontend
remains compatible with the additive fields/table. Follow the issue-11 rollback
procedure; preserve current private backup/asset archive before publication under
appropriate approval. No data deletion or restore is part of this release.

## Observed validation

- Locked `npm ci`; 30 unit/backend tests, lint/typecheck and app build passed.
- `npx convex dev --once --typecheck-components` passed on verified dev and added
  `samples.by_key`. No component or auth schema was changed.
- Three new backend tests cover exact setup idempotence and zero invented votes,
  owner validation, reset preserving visitor data/votes/other talks/users, collision
  refusal and corrupted-manifest atomic rejection. Existing authorization and
  scheduling tests remain passing. No load test or exhaustive audit claim.
- `node --env-file=.env.local scripts/check-sample.mjs` passed against real dev:
  setup twice, public discovery, denied public setup/reset with unchanged state,
  reset twice preserving a visitor question and vote, unchanged users and complete
  build-log entries/counts/history. It removed only its own smoke vote and retained
  one clearly labeled dev visitor question. Machine record:
  `issue-12-sample-results.json`. The script refuses production and override keys.
- All 56 Chromium Storybook interaction/axe checks and the static Storybook build
  passed, including available/loading/unavailable home states. Existing Storybook
  test-UI bundle-size advisory remains. No new production, physical-phone,
  VoiceOver or visual-baseline acceptance is claimed.
- Public production export verifies 33 records: 32 real findings plus one labeled
  synthetic authorization fixture; two reviewed, zero queued explain-more requests,
  four history events (three real, one synthetic unresolved). The newly observed
  published finding is retained. Original input 033 was copied unchanged from the
  production-acceptance checkout to reconcile it. No review decisions were changed.

## Preserved assets and privacy check

Public production had newer share metadata/icons absent from origin/main ece6c7d.
Before fixing, saved `entries/pending/issue-12-live-asset-drift.json`. Copied the
already published `index.html` metadata and five public assets from the production
acceptance checkout; HTTP reads confirmed all five files byte-for-byte and all
share/icon metadata tags match production. No new graphic or design was invented.
The existing app CSS is unchanged. Social-platform cache rendering was not tested.

Inspected release copy, sample strings, public notes and refreshed evidence. A
heuristic scan of 266 tracked/candidate text files found no credential-like JWT,
key/private-key marker, local user/volume path or email address. The export's own
secret-pattern guard also passed. These checks do not prove absence of every
possible sensitive fact or inspect Git history; no secrets were removed or
history rewritten. Public owner name, deployment URLs, fixture IDs and evidence
provenance remain intentional. Existing unresolved findings and review notes are
preserved. New sample content contains no real attendee/person information.

## Pending findings and observed resolutions

Both originals below were saved before correction and remain unreviewed/local,
awaiting authorization to add them to authoritative production:

- `entries/pending/issue-12-release-docs.json`: corrected stale README/reuse/runbook
  entry points; checked relative README links and public URLs. Historical evidence
  remains labeled, and production sample availability is explicitly pending.
- `entries/pending/issue-12-live-asset-drift.json`: included the exact already-live
  metadata and five assets after successful byte/tag comparison. This prevents
  the identified omission in the prepared artifact; it is not a deployment claim.

When added, use `entries:resolve` to record these observed outcomes. Packet changes
must use `entries:updateReviewPacket`, never direct cause edits. Review options
remain “This is clear and fair,” “Explain this more,” and “Leave it unresolved.”
Only Nikema's explicit finding-specific agreement authorizes reviewed=true.

```sh
npm run log:export
node --env-file=.env.production.example scripts/verify-build-log-export.mjs
```

The exporter scans top-level `docs/entries/*.json`; the pending subdirectory keeps
unpublished originals separate from live reconciliation. Keep the pending-note
appendix in BUILD_LOG.md until those findings are added; an export regenerates the
live snapshot and replaces that appendix. Do not silently discard local evidence.
