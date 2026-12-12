# Ask the Room — narration draft

Target: 2:45, including action pauses. This is a script, **not a transcript of a
completed recording**. Read in a natural voice; final captions must follow the
recorded words and timing. Bracketed directions are not spoken.

## 00:00–00:17 — premise

This is Ask the Room: a live question board for a talk, built with a coding agent
on Convex. The app is small on purpose. The interesting part is the public record
of where the build went wrong, what the evidence supports, and what remains uncertain.

## 00:17–00:42 — submit and receive

The audience joins without an account. The speaker signs in. These are separate
browser profiles, because tabs in one profile share the same audience identity.
I'll submit a question here. Watch the speaker's view: it arrives without a refresh.

[Submit “Demo recording: How do questions reach the speaker?” Hold both views
through actual arrival. Never say the last sentence until arrival is observed.]

## 00:42–01:02 — rank

Here are two more questions. A vote changes the ranking in both views. The vote
belongs to this browser, not a verified person, so this is a demo identity model.

[Submit “Demo recording: What happens when voting changes the order?” and
“Demo recording: What did the build log reveal?” Vote the ranking question above
the other two; hold through the remote update.]

## 01:02–01:17 — answer

The speaker marks this question answered. It leaves the unanswered list on the
audience side and appears under Answered. That marks its state; this walkthrough
isn't claiming we gave an actual talk answer.

[Mark only the new ranking question answered. Expand audience Answered.]

## 01:17–01:35 — public evidence

The public build log separates what happened, the evidence, the proposed cause,
and uncertainty. Its totals include one explicitly labeled authorization test
fixture, which isn't a real finding. The categories describe this build, not a
benchmark of Convex.

## 01:35–01:53 — pagination

One installed skill said pagination wouldn't work across a component boundary.
The version-matched guide said it would. The recorded backend checks passed.
That supports correcting this particular instruction, not judging all the docs.

## 01:53–02:08 — component IDs

Another skill's general ID rule omitted the component-boundary exception. The
installed guide explained it. This account still awaits review; it doesn't prove
the instruction caused an earlier mistake.

## 02:08–02:23 — test assumption

And a production test expected development's detailed error text. Production
redacted it. The corrected checks verified rejection, unchanged data, and an
authorized success. A failed test alone wasn't proof of a product bug.

## 02:23–02:45 — review and close

Review means Nikema finds the account clear and fair to publish, not that she
independently audited Convex. She can ask for more explanation or leave it
unresolved. My concrete docs improvement: update the installed pagination
instruction and state the one-paginated-call limit. Whether upstream has already
fixed it remains unverified.

[End on the pagination evidence and actual saved review state. No review write
is needed for the recording. Show live URL and repository in final delivery.]
