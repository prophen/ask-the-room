# Reusing buildLog (Convex 1.51.2)

The issue-10 fixture is a second app with its own config, schema, generated API,
local deployment and database. It installs a filesystem **copy** of the component,
not Ask the Room's app schema, auth components or Q&A functions. It uses the
lockfile-installed toolchain from this repository; a separate dependency install
or a published npm package was not tested. npm publishing remains out of scope.

## Exact local smoke setup

From the repository root, with Node 22+:

```sh
npm ci
node examples/build-log-host/prepare.mjs
cd examples/build-log-host
# Target: anonymous local development backend, never the main app or production.
env -u CONVEX_DEPLOYMENT -u CONVEX_DEPLOY_KEY CONVEX_AGENT_MODE=anonymous \
  ../../node_modules/.bin/convex dev --typecheck-components --tail-logs disable
```

Leave that process running. In another terminal at the repository root:

```sh
node examples/build-log-host/smoke.mjs
```

The smoke refuses non-anonymous/non-loopback configuration and nonempty component
counters. It also rejects shell deployment/key overrides before any CLI call.
It writes two synthetic entries, provisions only a synthetic owner
through an internal maintenance mutation, and saves results to
`docs/issue-10-reuse-results.json`. Stop `convex dev` after testing. To rerun,
stop it first, remove **only** `examples/build-log-host/.convex` and
`examples/build-log-host/.env.local`, then repeat the commands. These files hold
only this disposable fixture's state. Never commit `.env.local` or `.convex`.

The host authorizes every write using `ctx.auth.getUserIdentity()` and an indexed
server-owned allowlist keyed by `tokenIdentifier`. The test uses privileged CLI
`--identity` to simulate owner and non-owner identities. Anonymous rejection uses
actual unauthenticated HTTP. This proves the deployed wrapper checks identities;
it does **not** test JWT validation, password sign-in, session revocation or browser
flows. The fixture deliberately has no public signup or owner-grant endpoint.
For a real application, use its configured authentication provider and live session
checks. Ask the Room's `convex/buildLog.ts` uses Auth 2.1's `getAuthUserId` plus the
administrator-assigned `users.owner` flag on every review write.

## Install into an existing app

1. Copy `convex/components/buildLog/` into the host's `convex/components/`.
   Do not share the original component's live deployment or copy its data.
2. Remove the copied `_generated/` directory. Add to `convex/convex.config.ts`:

   ```ts
   import { defineApp } from "convex/server";
   import buildLog from "./components/buildLog/convex.config";
   const app = defineApp();
   app.use(buildLog);
   export default app;
   ```

3. Identify the host's local/dev target, then run
   `npx convex dev --typecheck-components`. This creates both the host
   `convex/_generated/` and component `_generated/` APIs. Do not hand-edit them.
   The host calls its own `components.buildLog`, not the component's `api` or
   `dataModel`. If mounted under a different name, use that generated mount name.
4. Copy/adapt the public read wrappers and authorize any public writes.
   `examples/build-log-host/convex/log.ts` is the tested minimal example.
   Keep maintenance APIs internal or administrator-only. Component `public`
   functions are visible to the host, **not directly to browser clients**.

## Current API

Calls below are relative to `components.buildLog`. All mutation results except
`entries.add` are `null` (the CLI may print no stdout for null).

| Function | Arguments and result | Contract |
| --- | --- | --- |
| `entries.add` | `entryFields` → string ID | Server sets `at`, `reviewed=false`; revision initially absent, treated as 0. Required: phase, feature, whoHitIt, task, whatTried, docsConsulted, docsAnswered, cause, resolution. Optional: error, suggestedFix, timeLostMinutes, evidence, reviewPacket. |
| `entries.list` | `{paginationOpts, cause?}` → pagination result | Newest first, indexed, public read wrapper permitted. Follow cursor until `isDone`; do not infer completion from record count. |
| `entries.counts` | `{}` → `{cause,count,reviewed}[]` | Nine causes, including zeros. Maintained transactionally; no entry scan on reads. |
| `entries.respond` | `{id,decision,note,expectedRevision}` → null | Requires a packet, matching revision and note ≤2,000 characters. Host must authorize. Trims note, records timestamp/history. |
| `entries.updateReviewPacket` | `{id,reviewPacket,cause?}` → null | Clears current response/approval, increments revision, atomically moves cause counters. Use for corrections; never patch cause directly. |
| `entries.resolve` | `{id,resolution,evidence?}` → null | Records observed resolution; clears current response/approval and increments revision. |
| `entries.markReviewed` | `{id,reviewed}` → null | Legacy low-level counter/state API; does not record a decision or note. Prefer `respond` for human reviews so history is retained. Never expose an unguarded wrapper. |
| `reviewHistory.list` | `{id,paginationOpts}` → pagination result | Newest response timestamp first; public notes and sources. |
| `reviewHistory.preserveCurrent` | `{id}` → null | Administrator maintenance: idempotently copies a pre-history current response with source `existing-response`. |
| `reviewHistory.recover` | `{id,revision,response,evidence,recoveryKey}` → null | Evidence-backed historical recovery only; idempotent key, rejects conflicting evidence. Does not grant current approval. |

See `validators.ts` for the literal phase/cause/decision sets. A packet contains
`whatHappened`, `evidence: string[]`, `interpretation`, and `uncertainty`.
Only `clear-and-fair` sets reviewed true; `explain-more` and `unresolved` keep it
false. A saved explanation request is a queue item, not an automatic invocation.
Acceptance-test replies are not finding approval.

**IDs:** Inside the component, table IDs use `v.id("entries")`. Across the host
boundary they are strings, including `_id` and history `entryId`. Host args and
return validators must use `v.string()` for these IDs: the host does not own the
component's table. Do not cast to a host-local ID or import the component's
`dataModel` to conceal a mismatch. The bundled authoring guide states this
exception explicitly; the expert skill's blanket “never v.string” rule does not.

**Counters:** Add, review, packet correction and resolution update the appropriate
counts in the same transaction. Repeated approval cannot increment the reviewed
count twice. Earlier counter rows without a `reviewed` field read as zero. Raw
inserts, dashboard patches and imports bypass these invariants. Use the API or a
purpose-built migration, and reconcile counts against exported entries.

**Revisions and history:** Missing revision means 0. Packet and resolution changes
increment revision even when a submitted value is identical, invalidating stale
review forms. Decisions append history without incrementing the packet revision.
Each history record retains revision, response decision/note/time, recordedAt and
source (`submitted`, `existing-response`, `recovered`), plus recovery evidence/key
when applicable. Preservation runs before replacing/invalidation of old responses.
No API edits/deletes history. This is application-level append-only behavior, not
protection against an administrator directly editing the database. History does
not retain every old packet body; preserved source inputs and correction files are
still needed. Earlier overwritten responses cannot be recreated without evidence.

## Portable export

Production is authoritative for the main app’s review data. Read its public configuration:

```sh
npm run log:export
node --env-file=.env.production.example scripts/verify-build-log-export.mjs
```

The export reads only public wrappers and writes `BUILD_LOG.md` plus
`docs/build-log-snapshot.json`. Both retain packets, uncertainties, current decisions
and notes, and paginated history. Markdown now includes packet revision and the
original-input reconciliation. Original `docs/entries/*.json` files are never
rewritten or blindly imported; matching is by unique feature + task and ambiguous
matches are explicitly flagged. Every changed input field includes original and
current values. The JSON retains the full returned public records and metadata.

Export verifies counters and rereads all entries/history/counts before writing.
The verifier independently compares the saved snapshot with live data and checks
that the Markdown includes packets, decisions, notes, history and corrections.
These sequential public queries are not an atomic backup or a general restore
format; a write after verification can make a snapshot stale. It contains no auth
credentials by design, and a heuristic JWT/key scan provides an additional guard,
not a guarantee that arbitrary free-text notes are safe to publish.
