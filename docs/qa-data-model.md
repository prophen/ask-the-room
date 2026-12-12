# Q&A data model

Issue #3 establishes the schema and server-only query helpers. It adds no public
Q&A endpoint, creation mutation, or UI. Existing auth and build-log ownership stay
unchanged.

- `talks.speakerId` references an app user. This is talk ownership, independent of
  `users.owner`, which grants build-log review access only. Talks require a title,
  code, intake flag, and creation/update timestamps (milliseconds since epoch).
- Codes are six ASCII letters or digits, stored uppercase. `normalizeJoinCode`
  trims outer whitespace, validates before uppercasing, and rejects internal
  spaces, punctuation, and Unicode lookalikes. Future creation mutations must use
  this same helper and check `by_code` in the insertion transaction. The string
  schema alone cannot enforce canonical formatting, and indexes are not unique
  constraints. `.unique()` deliberately exposes existing duplicate-code corruption.
- Questions require a talk, browser `authorId`, body, literal status (`unanswered`,
  `answered`, `hidden`), numeric `voteCount`, and creation/update timestamps. Votes
  require a question, browser `voterId`, and creation timestamp. Browser IDs are
  demo identities, not authenticated people or proof of ownership.
- Code lookup uses `talks.by_code`; question pages use the full talk/status prefix
  of `questions.by_talk_and_status_and_votes`, descending; voter lookup uses both
  fields of `votes.by_question_and_voter`. Equal counts sort by descending system
  creation time. No additional speculative indexes are added.
- Helpers are ordinary server-side functions, not client-callable endpoints.
  Future public wrappers must enforce visibility, redact browser IDs, and check
  speaker authorization before exposing hidden rows or changing talk state. Creation
  must derive speakerId from the authenticated session, never trust a client claim.

## Why store voteCount?

The ranking index needs the count on each question. Updating it in the same
transaction as inserting/deleting a vote makes indexed ranking cheap and reactive,
instead of reading all votes to sort every question. The tradeoff is contention:
many voters updating one question write the same document and may trigger
transaction retries. A sharded counter would spread writes but would not directly
supply this ranking index. Keep the simple counter for this small demo and measure
it in the upvote milestone; no burst or load test has been performed here.

Schema validation enforces field types and required fields, not business rules.
Future mutations must enforce nonnegative integral counts, body limits, nonempty
browser IDs, referenced-document existence, code uniqueness, and synchronized
vote writes. The vote index itself does not prevent duplicate votes. Closed intake
will block new questions only; voting remains open per the design decision.

## Evidence and limits

Read from installed Convex 1.51.2: `docs/what-to-use-when.md`,
`docs/database/schemas.mdx`, `docs/database/reading-data/indexes/indexes.mdx`, and
`docs/functions/validation.mdx` under `node_modules/convex/`.

Focused convex-test coverage checks canonical and invalid code boundaries, missing
lookups, duplicate-code detection, talk/status isolation across ranked pages,
question/voter pair isolation, invalid states, and missing speaker/author/voter
fields. These are isolated database tests, not browser or concurrency evidence.

## Issue #4 creation boundary

`talks:create` now accepts only a title and derives speakerId from an active Auth
2.1 session. `lib/createTalk.ts` retries up to ten random six-character codes,
checking `by_code` and inserting within the same mutation transaction. Title
length is 1–120 after trimming. `talks:getByCode` normalizes valid codes, returns
null for invalid/missing codes, and redacts document IDs/ownership fields. Its
isSpeaker flag is presentation data; future moderation mutations must still
perform their own server-side ownership checks. The speaker and audience routes
currently provide creation/sharing and a landing page, not question operations.

## Issue #5 public audience boundary

`questions:ask` accepts a normalized code, browser authorId (16–128 ASCII letters,
numbers, underscores or hyphens), and a nonblank body of at most 280 UTF-16 code
units before trimming. It checks talk existence and intake within its write
transaction and initializes unanswered/zero votes. `questions:list` accepts only
unanswered/answered and paginates the existing ranking index, returning only ID,
body, status and vote count. Hidden rows and browser identities are never public.

The browser stores one random UUID at `ask-the-room:audience-id`. Tabs on the same
origin/profile share it; private windows or other profiles have separate storage.
Web Locks serialize first initialization where available; submissions reread storage.
Storage errors block asking with an explanation while questions remain readable.
Clearing storage changes the ID. These are spoofable demo identities, not accounts.
A browser without Web Locks has no strict simultaneous-initialization guarantee.

## Issue #6 vote boundary

`questions:toggleVote` validates the browser ID, talk and question association,
and public status, then reads the question/voter index and inserts/deletes the
vote with the count update in one transaction. Answered questions are eligible;
intake closure does not stop voting. Hidden/missing/cross-talk questions fail.
The mutation rejects invalid persisted counts rather than writing negative or
unsafe counts. It preserves consistent data; it does not repair arbitrary admin
edits. Repeated separate toggles intentionally cancel, so callers must not add
blind automatic retries.

Public pages optionally accept voterId and return hasVoted plus creation time for
optimistic tie ordering, without returning identities. Per-question indexed reads
are bounded to the loaded page. Optimistic updates alter loaded cached rows only;
rendering sorts the combined loaded set, and subscriptions settle final ordering.
See issue-6-voting.md for the measured small burst, rollback evidence and limits.

## Issue #7 speaker boundary

`lib/speaker.ts` checks the active Auth 2.1 session, app user, and talk ownership.
`talks:setIntake` accepts an explicit boolean; `questions:setStatus` accepts only
answered/hidden and verifies question-to-talk membership. Hidden-to-answered is
rejected so stale commands cannot republish hidden content. The review owner role
and browser IDs confer no moderation permission. No new schema/index is needed.

## Issue #8 scheduled closure boundary

Optional talks fields `closesAt`, `closureJobId`, and `closureRevision` retain
compatibility with existing talks. `talks:setClosingTime` authorizes the active
speaker before validating and atomically canceling/replacing the schedule.
Manual `setIntake` cancels pending closure even when its boolean matches current
state. Internal `closeScheduled` checks revision and deadline, closes intake and
clears the job without canceling itself. Public lookup exposes the optional
closing timestamp but neither scheduler IDs nor revisions. See issue-8-scheduling.md
for timezone policy, observed checks and limits.
