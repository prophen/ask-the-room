# Voting evidence — December 10, 2026

Issue #6 uses the question/voter index to toggle a vote row and the denormalized
count in one mutation. Starting from consistent data, repeated or concurrent
operations preserve one row per question/browser and a count equal to the rows.
Corrupt negative/fractional/unsafe counts fail atomically; this is not a repair
routine for pre-existing corruption. Browser IDs are public, spoofable demo IDs,
not credentials. Answered questions remain eligible, closed intake leaves voting
available, and hidden/missing/cross-talk questions reject mutations.

Queries return a personal hasVoted flag, never voter/author IDs. Each loaded page
performs one indexed vote lookup per question when an ID is supplied. This adds
read work but bounds it to the page. Optimistic updates copy cached rows without
changing pagination cursors; the rendered loaded set is sorted by votes then
creation time. Unloaded questions await server reconciliation. Pending buttons
retain focus, suppress repeated clicks on that control, and show errors. Separate
tabs can still issue separate toggles; two toggles cancel. No automatic
application retry is appropriate for this toggle API.

## Observed checks

- 20 unit/backend tests passed, including repeated toggles, parallel same/different
  IDs, stored-row/count agreement, closed/answered eligibility, hidden/missing/
  cross-talk/invalid-identity rejection, corrupt-count rollback, immutable
  optimistic updates, page cursor preservation, and personal-state scoping.
- 28 Chromium Storybook interaction/accessibility tests passed. Selected state,
  pending repeat suppression, error feedback and focus have synthetic coverage.
- Lint and app build passed. Dev push with component typechecking passed against
  `nikema/ask-the-room`, `dev:posh-toucan-669`.
- `scripts/smoke-votes.mjs` opened three separate Chromium contexts at 375px. Three
  distinct stored IDs voted; question A overtook B in two subscribed audience
  views. No page errors or horizontal overflow were observed.
- `scripts/vote-client-probe.ts` used the real ConvexReactClient with the actual
  optimistic updater. An extra mutation argument deliberately failed server
  validation. The subscribed count samples were 3 → 4 → 3, proving observed
  optimistic application and rollback without a mock rollback implementation.
- Twelve separate HTTP clients simultaneously voted for B using distinct IDs:
  12 successes, no failures, 655 ms total. Another twelve simultaneous requests
  used one shared ID: 12 successes, no failures, 749 ms total. Final B count was
  12, matching 12 stored vote rows with no duplicate voter IDs. A retained its
  three rows/count. A bounded CLI read of the dev votes table verified those rows.
  Raw nonsensitive results are in `issue-6-vote-results.json`.
- Independent scoped review found the selected-button label mismatch; corrected
  to stable Upvote text plus aria-pressed. Axe then caught selected contrast at
  2.34:1; corrected to white on blue, and the 28-test rerun passed. Both findings
  were logged before fixes and remain unreviewed by Nikema.

## Limits and remaining checks

This was a small synthetic dev burst, not a production load test. No application
retries were added. HTTP responses do not expose internal OCC retry counts, so
server retries are unknown; successful requests do not prove zero retries. Unit
parallel calls run in convex-test, not the production concurrency engine. The
live burst is the separate concurrency evidence. Synthetic questions/votes remain
in dev talk TGT83H. No production writes were made.

No physical phone, Safari/Firefox, screen-reader or speech-input audit was run.
Live rollback covers server argument rejection, not every transport/disconnect
failure. No large multi-page live ranking stress test was performed. The default
list loads 20 rows; optimistic updates only know loaded rows. Backend tests cover
closed/answered/hidden cases; no live speaker moderation controls exist yet.

Predecessor PR18 Chromatic build 11 failed Storage Unavailable interactions at
both widths and listed visual changes needing review. The story now waits for
its asynchronous alert; local tests pass, but hosted resolution is unconfirmed.
This timing account is logged with uncertainty. No hosted visual acceptance,
formal human approval, or owner review decision is claimed.

Installed docs read: `what-to-use-when.md`, `functions/mutation-functions.mdx`,
`client/react/optimistic-updates.mdx`, `database/advanced/occ.mdx`, and the cursor
and manual-pagination sections of `database/pagination.mdx` (Convex 1.51.2).

## Follow-up: denied Closed story

Nikema denied build 12 Questions:Closed at 1280px. The story placed its own
row/record/margin inside the shared decorator's row/record/margin, narrowing the
form and duplicating the dark margin. Removed the inner layout and applied closed
styling/status to the shared wrapper. Headless Chromium at 1280px and 375px
confirmed one row and margin, no nested row, disabled submission and no overflow;
textarea widths were 716px and 335px. The 28 story tests, lint and static Storybook
build passed. Logged before fixing and resolved after validation, still unreviewed.
The user's denial remains in place; human visual approval is not implied.
