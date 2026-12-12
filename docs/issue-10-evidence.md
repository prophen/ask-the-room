# Issue #10 — reuse and evidence handoff

Validated December 11, 2026 (America/Los_Angeles; machine timestamps use UTC).
Issue: https://github.com/prophen/ask-the-room/issues/10.
Agent: T3 Code / Codex harness, gpt-6-astra, medium effort.

Scope and instructions read: [AGENTS.md](../AGENTS.md),
[demo plan](demo-plan.md), [experiment record](experiment.md), and
[chosen design](../design/README.md). The design and application UI are unchanged.
[PR #23](https://github.com/prophen/ask-the-room/pull/23)'s merged acceptance
work is inherited; the iPhone Comet/Safari and Safari VoiceOver results remain
user-reported evidence in [issue #9's matrix](issue-9-acceptance.md). Manual
acceptance was not repeated and its replies were not interpreted as review of
findings. No work on issue #11, production deployment or npm publication occurred.

## Observed backend behavior

- Started by querying the saved review queue on dev `posh-toucan-669`
  (`nikema/ask-the-room`): 21 entries, two reviewed, zero current `explain-more`
  responses. No explanation request required a new packet. The historical request
  “Is this fixed now for future builds?” remains in append-only history alongside
  its later clear-and-fair decision; it is not a current queued request.
- Installed a source copy in `examples/build-log-host` on a separate anonymous
  local backend at loopback port 3210. Removed copied generated files first;
  `convex dev --typecheck-components` regenerated host/component APIs, added
  `owners.by_identity` and reported “Installed component buildLog.” No source
  changes to the actual component were needed.
- The real local smoke passed seven grouped assertions. It exercised two synthetic
  records, cursor pagination/filtering, string IDs, public counts, anonymous and
  non-owner denial, authorized writes, all three decisions, note limits, counter
  transfers, revisions/stale submissions, resolution invalidation and five history
  events. Earlier history records stayed byte-for-byte equal after correction and
  resolution. Direct HTTP calls to the component mutation and internal provision
  endpoint were rejected. [Machine result](issue-10-reuse-results.json),
  [driver](../examples/build-log-host/smoke.mjs),
  [exact setup/API](build-log-reuse.md).
- CLI `--identity` simulates authenticated identities using administrator access.
  This is an observed backend authorization check, not real JWT issuance/password
  login or a browser test. Only synthetic fixture records were approved. The local
  backend was stopped after the smoke; no real owner account was provisioned.

## Actual Convex MCP use

The configured `mcp__convex` tools were present and executed in this task:

| Call | Observed result |
| --- | --- |
| `status({projectDir: this worktree})`, initially | Error: no CONVEX_DEPLOYMENT set. This fresh worktree lacked `.env.local`. |
| `status`, after writing the known dev selector and public client URL | Returned `https://posh-toucan-669.convex.cloud`, allowedTools `all`; separately listed production as metadata-only. No production tool was called. |
| `run(buildLog:list, {paginationOpts:{numItems:100,cursor:null}})` | 21 entries, isDone true; no saved explain-more request. |
| `run(buildLog:counts, {})` | docs-outdated 1/1 reviewed; tooling-or-env 2/0; other 18/1; other categories zero. These are start-of-task counts. |
| `functionSpec` | Successfully returned deployed function metadata. |

This verifies actual status/query/metadata use, not every MCP capability. Component
maintenance used the known CLI `--component buildLog` path; no MCP component
mutation, env write, production operation or deployment-through-MCP is claimed.
Do not commit deployment selectors containing credentials or raw auth outputs.
The initial selection failure, its correction and concrete limits are logged.

## Snags and corrections

Four meaningful findings were logged before their corrections, then resolved after
observed validation. All remain unreviewed:

- Missing per-worktree MCP deployment selection; status and queries worked after
  configuring the already known dev target.
- Smoke driver parsed empty successful null output as JSON; handling empty output
  allowed provisioning/review/correction/resolution to complete.
- Smoke driver assumed the second one-record page must report completion;
  the real backend required following its cursor instead. The corrected driver
  continues until `isDone` and verifies exact record/history membership.
- The expert skill's blanket `v.id`, “never v.string” instruction omits the
  component boundary exception explicitly stated in installed authoring docs.
  The second host follows those version-matched docs. This is an instruction
  comparison, not proof that it caused any earlier error.

Original inputs: `docs/entries/issue-10-*.json`. Observed resolutions and IDs:
[issue-10-resolutions.json](review-packets/issue-10-resolutions.json).
No original input or prior evidence was overwritten. Existing earlier limitations
remain visible, even where later acceptance provides additional evidence.

## Export and automated validation

`npm run log:export` refreshes [BUILD_LOG.md](../BUILD_LOG.md) and the complete public
[JSON snapshot](build-log-snapshot.json). It includes current packets and uncertainty,
revisions, decisions/notes, history with provenance, and original-to-current field
comparisons. In particular, the original Explicit table IDs classification remains
`agent-ignored-docs` in its input and is explicitly reconciled to current `other`;
it is not silently rewritten. The original review-history loss and evidence-backed
recovery remain documented. The history is not a complete audit of packet bodies.

Final verification returned **25 entries, two reviewed, zero current explain-more
responses, three history events and 25 reconciled original inputs**, with
`liveMatches: true`. The two existing approvals were unchanged.

`node --env-file=.env.local scripts/verify-build-log-export.mjs` compares saved
records, history and counts with fresh public queries and checks Markdown coverage
and original input matches. Export also checks counts against records, rereads data
before writing, and scans for common credential/JWT formats. Public queries do not
return auth tables or tokens. This is a sequential evidence snapshot, not an atomic
backup; free-text privacy review is still prudent before publication.

27 existing unit/backend tests, root lint/typecheck and the app build passed.
The independent fixture passed Convex host/component typechecking during real local
deployment. Root lint intentionally excludes that standalone fixture because a clean
checkout has no copied component/generated API until its setup is run. No UI changed,
so browser/Storybook/manual acceptance was not rerun. No performance, load, production,
new authentication-provider integration, or npm package compatibility claim is made.

Installed documentation actually read for this task: `what-to-use-when.md`,
`components/authoring.mdx`, `components/using.mdx`,
`cli/local-deployments-for-dev.mdx`, `cli/background-agents.mdx`,
`auth/functions-auth.mdx`, `functions/validation.mdx`, and
`functions/mutation-functions.mdx` from Convex 1.51.2. Skills consulted:
`convex`, `convex-expert`, `convex-deploy-guard`. CLI help inspected for `dev`,
`run`, and `deployment create`.

The baseline remains **not a controlled AI-files-and-MCP-only experiment**.
No new human approval is required to preserve this evidence. Optional finding
review belongs to Nikema: “This is clear and fair,” “Explain this more,” or
“Leave it unresolved.” PR review/merge is the remaining handoff step.
