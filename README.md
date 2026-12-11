# Ask the Room

A live talk Q&A built on Convex with a coding agent, with meaningful snags logged in a reusable component.

## Current milestone

The first slice is implemented: React + Vite, a local `buildLog` component, public read-only `/build-log`, cause counters, indexed filtering, reactive pagination, and a portable Markdown export. `/` describes the build in progress. The audience and speaker features are not implemented yet.

Start locally (Node 22+):

```sh
npm ci
npm run dev
```

Convex configures a development deployment and starts Vite. In an already configured checkout, `npm run dev:web` starts just the frontend. `.env.local` is ignored by Git; never commit deployment credentials. A new checkout can create its own dev deployment with `npx convex dev`.

Routes: `/` and `/build-log`. The frontend has not been published to production.

## Build log

The component owns its tables and mutations. `list` and `counts` are public reads, so anonymous visitors can read but cannot add, resolve, or review entries. The server-authorized `buildLog:respond` mutation allows only the assigned owner to save review decisions; developer CLI access remains required for log maintenance.

```sh
# Adds once; rerunning this inserts another entry.
npm run log:add -- docs/entries/your-entry.json

# Only after Nikema reviews the classification:
npx convex run --component buildLog entries:markReviewed '{"id":"ENTRY_ID","reviewed":true}'

npm run log:export
```

Entries always start with `reviewed: false`. Editing a resolution resets review. The cause counters include unreviewed classifications; they are hypotheses, not verified findings. Each cause also has a reviewed count. Both are maintained in the same transaction as the insert or review change, so the public counts query never scans all entries. Do not insert rows directly through the dashboard or import API, which would bypass those counters.

## Reuse the component

1. Copy `convex/components/buildLog/` into another Convex app.
2. Import its `convex.config.ts` from the app config and call `app.use(buildLog)`.
3. Run `npx convex dev` to generate types and install its isolated tables.
4. Copy the read-only wrappers from `convex/buildLog.ts`, or call `components.buildLog.entries.*` from your own authorized backend functions.

The component has no auth or environment dependencies. Keep write wrappers private or add application authorization if another app needs them. Publishing an npm package is out of scope.

## Layout and evidence

- `convex/components/buildLog/`: schema, validators, entry mutations, pagination, counters.
- `convex/buildLog.ts`: public read-only wrappers.
- `src/App.tsx`: home and build-log UI.
- `convex/buildLog.test.ts`: component-boundary pagination, counts, and review behavior tests.
- [Supplied plan, edited for publication](docs/demo-plan.md), [original prompt](docs/baseline-prompt.md), [experiment record](docs/experiment.md).
- [Build log snapshot](BUILD_LOG.md). Original snag inputs are in `docs/entries/`; do not blindly re-import them.

```sh
npm test
npm run lint
npm run build
npx convex dev --once --typecheck-components
```

## Next

Implement talk/question/vote schemas and indexed audience queries, then per-browser vote toggles and optimistic updates. Add Convex Auth 2.x for speakers and server-side authorization before exposing talk creation and moderation. Scheduled close, production hosting, phone/browser verification, recording, and the evidence-based case study follow.

The baseline is not a controlled AI-files-only experiment; see the experiment record. No docs issue or product bug is confirmed until human review. No external reports have been filed.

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
