# Ask the Room

A live talk Q&A built on Convex with a coding agent, with meaningful snags logged in a reusable component.

[Live app](https://beaming-pika-848.convex.site) · [Public build log](https://beaming-pika-848.convex.site/build-log) · [Repository](https://github.com/prophen/ask-the-room)

The production app supports speaker sign-in, talk creation/sharing, live audience
questions and vote toggles, answer/hide controls, and manual or scheduled intake
closure. One speaker owns each talk. Closing intake stops new questions;
reading and voting stay open. The build log records failures, proposed causes,
uncertainties and the owner's review history.

The public sample is live: choose “Join the sample talk” on the home page or
[open SAMPLE](https://beaming-pika-848.convex.site/t/SAMPLE). Five invented
questions are labeled, with zero votes at setup; later activity comes from
visitors and labeled verification checks. [Sample setup/reset and release
evidence](docs/issue-12-release.md).

## A short walkthrough

[Watch the 2:25 demo on YouTube](https://youtu.be/PrWpuk5rGHA) · [Transcript](docs/video/issue-13/transcript.txt) · [Captions and chapters](docs/video/issue-13/delivery.md)

See a question move up the queue in both browsers, then [jump to the build log](https://youtu.be/PrWpuk5rGHA?t=58) to see how we tested conflicting pagination instructions.

1. Open the home page and join the sample. Its five seeded questions are labeled
   invented examples, including one answered-state example. They start at zero
   votes; later votes and questions may come from visitors. No seeded content is
   a build-log finding. Keep personal information out of this public demo.
2. Ask a question (280 characters maximum), toggle a vote, and open Answered.
   Changes arrive live. The sample is shared, so its state can change while you
   use it. If intake is closed, you can still read and vote.
3. To try speaker controls, choose “Start a talk,” create a username/password
   account or sign in, and share the audience link with a phone or separate
   browser profile. Only that talk's speaker can moderate it. No shared sample
   speaker password is published.
4. In your talk, answer or hide a question, close/reopen intake, or schedule a
   closing time. Closed intake keeps an existing draft and leaves votes open.
5. Open the build log, filter a cause and expand a review packet. Unreviewed
   interpretations are provisional. Review means Nikema finds the account clear
   and fair to publish, not that she independently audited Convex.

## Local setup

Use Node 22+ and the locked dependencies:

```sh
npm ci
npm run dev
```

Convex configures your own development deployment and starts Vite. Confirm the
selected deployment before pushing code. On an already configured checkout,
`npm run dev:web` starts only the frontend. `.env.local` is ignored; never commit
credentials or place them in `VITE_*` variables. Username/password Auth 2.1 does
not need a copied signing key; dev and production accounts/sessions are separate.

Routes: `/`, `/build-log`, `/start`, `/t/:code`, and `/t/:code/speaker`.
New signups can create their own talks but cannot review build-log findings.
Do not promote an arbitrary signup. Sample setup uses an existing known owner;
it never creates an account, grants a role or resets credentials.

For production, follow the [release runbook](docs/issue-12-release.md) and the
[hosting/rollback details](docs/issue-11-production.md). The tracked
`.env.production.example` contains public URLs only. Keep `.env.local` on dev;
the hosting CLI selects production and builds with its backend URL. Production
code deployment, sample writes and log maintenance require explicit approval.
Do not replay the historical dev-to-production evidence import.

## Storybook, accessibility, and Chromatic

```sh
npm run storybook        # Component explorer on port 6006
npm run build-storybook  # Static output in storybook-static/
npx playwright install chromium
npm run test:a11y        # Chromium story interactions and axe accessibility checks
TEST_BROWSER=firefox npm run test:a11y # after npx playwright install firefox
TEST_BROWSER=webkit npm run test:a11y  # after npx playwright install webkit
```

Storybook uses the app's CSS and synthetic stories for home, build-log states and owner
review controls, talk creation/sharing, questions, voting, moderation and scheduled
closure. Fixtures are synthetic and require no Convex deployment or credentials.
Owner sign-in and live pagination
are checked separately. See [the acceptance matrix](docs/issue-9-acceptance.md)
for observed checks and remaining limits.

The Accessibility addon is enabled globally with `a11y.test: "error"`, so detected
violations fail the browser test command and the GitHub Actions accessibility job.
`npm test` still runs the existing backend unit suite. Automated checks do not
replace keyboard and screen-reader review.

To connect hosted visual and accessibility testing:

1. Create or select a Storybook project for this repository in Chromatic.
2. Add its project token as the GitHub Actions repository secret
   `CHROMATIC_PROJECT_TOKEN` (never commit it).
3. In Chromatic, open **Manage → Automate → Tests** and enable **Accessibility tests**.
4. Push the configuration or run the workflow manually to establish the first
   baseline. Subsequent builds test changes at 375px and 1280px widths.

The workflow runs unit tests, lint, the app build, local accessibility checks
and the Storybook build on pushes and pull requests,
including forks. Chromatic publishing runs on repository pushes or manual runs;
it requires the token and waits for results, without automatically accepting
changes. Missing configuration fails explicitly. Review the initial hosted
baseline in Chromatic before treating later comparisons as regressions.
For a local upload, set `CHROMATIC_PROJECT_TOKEN` in your shell and run
`npm run chromatic`.

Configuration follows the [Chromatic accessibility setup](https://www.chromatic.com/docs/accessibility/usage/)
and [Storybook Vitest integration](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon).

## Build log

The component owns its tables and mutations. `list` and `counts` are public reads, so anonymous visitors can read but cannot add, resolve, or review entries. The server-authorized `buildLog:respond` mutation allows only the assigned owner to save review decisions; developer CLI access remains required for log maintenance.

```sh
# Development only: this helper reads .env.local. Adds once; reruns duplicate.
npm run log:add -- docs/entries/your-entry.json

# Production maintenance needs explicit approval and an explicit target;
# use entries:add / entries:resolve via the component CLI (see release runbook).
# Never import the dev snapshot over authoritative production review data.

# Record a finding review only after Nikema explicitly agrees:
# Prefer the owner controls on /build-log; they save decision, note and history.

npm run log:export
```

Entries always start with `reviewed: false`. Editing a resolution resets review. The cause counters include unreviewed classifications; they are hypotheses, not verified findings. Each cause also has a reviewed count. Both are maintained in the same transaction as the insert or review change, so the public counts query never scans all entries. Do not insert rows directly through the dashboard or import API, which would bypass those counters.

## Reuse the component

The component was copied into a minimal second app and exercised on a real,
isolated local Convex backend. See [exact setup and current API](docs/build-log-reuse.md)
and [recorded results and limits](docs/issue-10-evidence.md). The fixture regenerates
both APIs and tests authorized host wrappers, string IDs, pagination, counters,
packet revisions, and append-only decision history. Publishing an npm package is
out of scope.

## Layout and evidence

- `convex/components/buildLog/`: schema, validators, entry mutations, pagination, counters.
- `convex/buildLog.ts`: public reads and server-authorized owner responses.
- `src/App.tsx`: home, sample discovery and build-log UI.
- `src/Talks.tsx`, `src/Audience.tsx`, `src/Speaker.tsx`: talk creation, sharing, audience and speaker views.
- `convex/talks.ts`, `convex/questions.ts`, `convex/lib/`: authorization, Q&A, indexes and scheduling.
- `convex/sample.ts`: administrator-only sample setup/reset and public discovery.
- `scripts/`: export verification, guarded provisioning and acceptance drivers.
- `examples/build-log-host/`: independently generated component reuse fixture.
- `design/`: chosen Margin design and clearly labeled synthetic studies.
- `convex/buildLog.test.ts`: component-boundary pagination, counts, and review behavior tests.
- [Supplied plan, edited for publication](docs/demo-plan.md), [original prompt](docs/baseline-prompt.md), [experiment record](docs/experiment.md).
- [Build log snapshot](BUILD_LOG.md). Original snag inputs are in `docs/entries/`; do not blindly re-import them.

```sh
npm test
npm run lint
npm run build
npx convex dev --once --typecheck-components
```

## Scope and evidence limits

Production is live. Recording (#13) and the case study (#14) remain separate work.
There are no multiple-speaker talks, profanity filters, moderation beyond hide,
verified audience identities, payments, email flows, third-party AI calls or
passkeys. Browser IDs can be replaced or forged; this is not a ballot system.
Public questions and notes should not contain private information.

Production API acceptance passed; Nikema reported the owner browser lifecycle
and phone/separate-browser Q&A checks passed. These are separate evidence classes:
see [production acceptance](docs/issue-11-acceptance.md). Earlier iPhone
Comet/Safari and Safari VoiceOver checks in [issue #9](docs/issue-9-acceptance.md)
were on dev. No production VoiceOver test, production load test or exhaustive
security audit is claimed. Five previously recorded moderate dev-tooling audit
findings remain; dependencies were not upgraded in this release.

The baseline is not a controlled AI-files-only experiment; see the experiment record. Unreviewed classifications remain provisional; human review means the account is clear and fair to publish, not an independent technical audit. No external reports have been filed.

## Reviewing a finding

Each entry has a review packet before the expandable technical record:
what happened, evidence, proposed interpretation, and uncertainty. Review means
“I understand this account and think it is fair to publish under my name,” not
“I independently verified Convex.” Sign in using “Owner sign-in” on `/build-log`, select a response beside a packet, optionally add a public note, and press “Save review”:

- “This is clear and fair.”
- “Explain this more.”
- “Leave it unresolved.”

Only “Clear and fair” marks reviewed. “Explain more” saves a request for the next build session; it does not automatically invoke an agent. “Leave unresolved” keeps the entry unreviewed. Anonymous visitors and signed-in non-owners cannot save reviews.
For existing entries, a developer uses `entries:updateReviewPacket` via the
component CLI; changing a packet or cause clears review and updates counters.
The original snag inputs are preserved in `docs/entries/`; subsequent review
packets and classification corrections are in `docs/review-packets/`. The live
log and exported BUILD_LOG.md show the current interpretation.

Owner authentication uses Convex Auth 2.1 username/password. Accounts start with
owner=false; registration never grants review privileges. A deployment administrator
assigns the known owner's user ID via the internal `users:setOwner` mutation.
Do not assign the first registrant or trust a client-supplied role. Reviews are
checked against the active session and role on every write. Backend tests cover
anonymous/non-owner rejection, revoked sessions, all review decisions, and stale
packet rejection. Notes are public, capped at 2,000 characters, and rendered as text.

## Voting and browser identity

Each browser profile stores a random ID in localStorage. Tabs share that ID;
separate profiles normally differ. Clearing or forging the ID permits more votes,
so this is demo identity, not proof of a person or an authorization boundary.
One toggle inserts or removes the indexed question/voter row and updates the
question's count in the same transaction. Two separate toggles cancel; this is
not an idempotent set-vote API, so do not add automatic application-level retries.

Unanswered and answered questions both accept votes, even after intake closes.
Hidden/nonexistent questions and cross-talk question IDs reject votes. Optimistic
counts and ordering affect loaded questions only; server subscriptions reconcile
ranking and roll back failed writes. The button holds focus while saving, blocks
repeat clicks in that control, and offers a retry after errors.

The small dev burst used 12 concurrent requests, not production load. Three
browser identities changed ranking in two subscribed views. A real-client
validation failure rolled the count back from 4 to 3. See
[results and limits](docs/issue-6-voting.md). Reproduce against the guarded dev
fixture with Vite on port 5175 and
`node --env-file=.env.local scripts/smoke-votes.mjs`; it writes synthetic data.

## Production release

Production preparation, environment separation, owner provisioning, dependency
assessment, validation and rollback: [issue #11 runbook](docs/issue-11-production.md).
The production frontend is deployed at https://beaming-pika-848.convex.site.
The refreshed public build-log snapshot contains 34 real findings and one labeled
authorization test record, with review history preserved. Counts can change; the
export date and source are recorded in the snapshot. Production owner setup and API checks
passed; Nikema reported all phone/separate-browser acceptance checks passed. See
[production acceptance](docs/issue-11-acceptance.md).
