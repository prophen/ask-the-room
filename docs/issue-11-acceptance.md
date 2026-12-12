# Issue #11 — production acceptance

December 12, 2026. Production: beaming-pika-848.
Frontend: https://beaming-pika-848.convex.site.
Backend: https://beaming-pika-848.convex.cloud.
PR #25 merged with all four checks passing; the deployed frontend includes its
landing-copy correction. This record adds production acceptance evidence.

## Owner provisioning and browser lifecycle

Nikema explicitly requested proceeding with the production owner setup and
acceptance plan. Credentials were supplied in T3's private credential card,
read from files by the guarded provisioning script, never printed or committed.
The existing internal users:setOwner mutation granted only the newly created,
authenticated known owner's user ID. No arbitrary signup was promoted.

The real backend signup, password sign-in, owner lookup and session revocation
checks passed. Nikema then reported all four browser checks passed: owner controls
appear on sign-in, survive reload, disappear after sign-out, and return after
signing back in. These are user-reported checks, not agent-observed browser login.
Real findings were left unchanged. An agent-controlled incognito browser separately
confirmed the public log renders while signed out, without owner controls.

## Live API acceptance

`scripts/production-acceptance.mjs` requires explicit production acknowledgment,
uses private credential files for the known owner and random in-memory credentials
for a synthetic non-owner. It creates a labeled talk and question, then checks:

- New signup remains owner=false; the known owner is owner=true.
- Anonymous and other-speaker callers cannot moderate the owner's talk.
- Anonymous and non-owner callers cannot write a review to a valid synthetic
  record; its contents remain unchanged by rejected writes.
- Submission, vote/unvote, closure rejection, voting while closed, reopen,
  answer, hide, and rejected voting on hidden questions work.
- Known-owner review write succeeds on a synthetic fixture only, remains
  reviewed=false, and appends one history event. Real finding records remain
  exactly unchanged during this operation.
- Session revocation returns viewer=null for both signed-in clients.

Machine result: `issue-11-production-acceptance-results.json`. Successful API talk
MHJ32J; synthetic review record j97byeagdzmsrb69zebgbjys5s8ky2g2. The fixture is
explicitly labeled “not a finding”; its proposed cause is not evidence of a defect.
It is retained with its history. The public log count therefore includes one test
record; separate it from real snag counts in any later analysis.

These are real HTTP mutation/query checks, not browser realtime, physical-phone,
load, or exhaustive security tests. `check-release-access.mjs` also passes against
production, confirming public reads and rejected anonymous/internal endpoint writes.
No backend application change was made to pass these tests.

## Driver failures and evidence limits

The first driver used a generic catch that obscured the failing step. Logged
before adding phase/error-kind diagnostics. The original three attempts rejected
at a regex expecting development's “Only the owner” text; production returned
“Server Error.” A fourth run reached intake and encountered the same error-message
assumption there. The installed error-handling guide explains production redaction
and application-error data. The corrected test verifies rejection and resulting
state, including a successful authorized counterpart, rather than matching dev
messages. A later owner sign-in returned status=error before additional fixtures
were created; its error subtype was not captured, so rate limiting is only a
possible explanation. The next full run succeeded. No credentials were printed.

Findings j977x3fxw7nt0ve4qbwva3420s8ky4fp and j97cfsqvcrx8thdam658mvka3d8kzq61 were
saved unreviewed and resolved after the corrected live run. The error-message
packet was revised through entries:updateReviewPacket to cite the error-handling
guide actually read and distinguish observation from interpretation. Original
inputs remain in docs/entries. The later cleanup sign-in also returned error;
a later authenticated cleanup succeeded. No specific sign-in failure cause was established.

Four partial talks were observed: 67EVAL, YR95RK, 8858Q6 (open), XJ92R3 (closed).
67EVAL was selected for the human phone check. Subsequent cleanup closed and
verified YR95RK, 8858Q6, XJ92R3 and MHJ32J; see issue-11-fixture-cleanup.json.
Synthetic non-owner accounts remain;
all script-created sessions were revoked in finally blocks. No fixture deletion or
real finding approval was performed.

## Manual production Q&A

Nikema reported all checks passed for 67EVAL: phone audience plus separate
computer speaker, submission and live appearance, vote/unvote, answer/hide,
close/reopen, draft preservation and voting while closed. These are user-reported
production checks. Phone model, OS and browser versions were not collected; no
new production VoiceOver test is claimed. Earlier issue #9 iPhone Comet/Safari/VoiceOver results
remain user-reported dev acceptance; they are not relabeled as production tests.

The uncontrolled-baseline caveat still applies. No npm publishing, case-study or
video work was added. The planned issue #11 production acceptance criteria are now satisfied with
the evidence classes and limits above.


## Portable export and local checks

Production export verified 32 entries (31 real findings plus one test record), two
unchanged approvals, zero current explain-more responses, four history events
(three real decisions plus one synthetic unresolved response), and 31 reconciled
original inputs. History and real finding approvals were preserved. Lint/typecheck
and the corrected production public-access smoke passed. No UI changed, so visual
baselines and browser stories were not rerun for this evidence-only follow-up.
