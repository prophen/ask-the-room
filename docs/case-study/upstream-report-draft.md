# Upstream reports for convex/agent-skills

> Prepared December 12, 2026 for issue #14. At Nikema's explicit request,
> reports 1 and 2 were filed that day from her GitHub account as
> [convex/agent-skills#41](https://github.com/convex/agent-skills/issues/41) and
> [#42](https://github.com/convex/agent-skills/issues/42). Report 3 is **not
> filed**. The filed text differs from the drafts below only in small wording
> changes.

## Where and how to report

- Target: [`convex/agent-skills`](https://github.com/convex/agent-skills), the
  source recorded in `skills-lock.json`. Issues are enabled. On December 12 the
  latest main commit was `13849038a4` ("Sync from convex-agents@6eb8400",
  December 4), which is the same commit that is installed here.
- Each main commit says "Sync from convex-agents". The skills appear to be
  maintained somewhere else and mirrored here, so an issue is probably more
  useful than a PR. This is an inference; the repository doesn't say it.
- The repository's [AGENTS.md](https://github.com/convex/agent-skills/blob/main/AGENTS.md)
  and README "Contributing" section cover writing skills (narrow focus, no
  emojis, `// Bad:` / `// Good:` examples). Neither describes a process for
  reporting issues.
- Precedent: [convex/agent-skills#15](https://github.com/convex/agent-skills/issues/15)
  reported a `convex-create-component` example that conflicted with the AI
  guidelines, with a suggested replacement. It was closed within 20 minutes.
  The drafts below follow its shape: one issue per problem, quoted text and a
  concrete suggestion.
- Duplicate search on December 12: no issue or PR mentions `paginate`. The one
  issue matching `v.string` is #15, which is unrelated.

Report 3 has weak evidence, as explained below. Consider sending only 1 and 2.

---

## Report 1 (filed as #41): convex-create-component says built-in `.paginate()` doesn't work across components, but Convex docs say it does

**Title:** convex-create-component: pagination rule contradicts components/authoring docs

The `convex-create-component` skill's Critical Rules
(`skills/convex-create-component/SKILL.md`, lines 209–211 at `13849038`) say:

> If the component needs pagination, use `paginator` from `convex-helpers`
> instead of built-in `.paginate()`, because `.paginate()` does not work across
> the component boundary.

The Convex docs say the opposite, both in `node_modules/convex/docs/components/authoring.mdx`
for `convex@1.51.2` and on https://docs.convex.dev/components/authoring
(checked December 12, 2026):

> The built-in `.paginate()` works in components and supports reactive
> pagination with `usePaginatedQuery` from `convex/react`. Note: a query can
> only make one paginated call across all app and component `runQuery` calls.
> The second call will throw an exception.

**Reproduction (convex 1.51.2):** A local component's public query calls
`ctx.db.query("entries").withIndex(...).order("desc").paginate(paginationOpts)`.
An app query wraps it with `ctx.runQuery(components.<name>.<fn>, args)`. On a
dev deployment, the public app wrapper returned two distinct cursor pages, and a
`ConvexClient` subscription received an update after a component mutation. The
production page reads the same wrapper with `usePaginatedQuery`
(https://beaming-pika-848.convex.site/build-log). A `convex-test` test covers the
wrapper path:
https://github.com/prophen/ask-the-room/blob/main/convex/buildLog.test.ts#L31

**Suggested replacement:**

```md
- Built-in `.paginate()` works inside components and with `usePaginatedQuery`
  through an app wrapper. A query can make only one paginated call across all
  app and component `runQuery` calls; for more than one, use `stream` from
  `convex-helpers`.
```

**Limits:** Tested on convex 1.51.2 only. We don't know which release made the
old rule obsolete.

---

## Report 2 (filed as #42): convex-expert's "never v.string()" ID rule omits the component boundary

**Title:** convex-expert: ID rule should note that IDs become strings across component boundaries

`skills/convex-expert/SKILL.md:31` (at `13849038`):

> v.id(tableName) for IDs, never v.string(); undefined is not a Convex value (use null).

`components/authoring.mdx` (convex 1.51.2):

> In addition, you cannot currently have a `v.id("table_name")` validator that
> represents a table in another component / app. […] For this reason, all `Id`
> types in the `ComponentApi` become simple strings.

An agent that follows the skill literally will give a component's return
validator a component-local `v.id(...)`. When we did that, the host's
typecheck rejected it: `entryId: string` from the component API was
incompatible with the host's `Id<"entries">`.

**Suggested replacement:**

```md
- Use `v.id(tableName)` for IDs within one app or component, not `v.string()`.
  Exception: IDs crossing a component boundary are plain strings; validate them
  with `v.string()` in the component's public API.
```

**Limits:** This compares two sets of instructions. We did not show that the
skill line caused our typecheck error.

---

## Report 3 (optional, weaker): advanced-patterns example omits the table name in `db.patch`

`skills/convex-create-component/references/advanced-patterns.md:94` has
`await ctx.db.patch(existing._id, args);`. The `@convex-dev/explicit-table-ids`
rule in `@convex-dev/eslint-plugin` 5.x flags this form ("Database patch call
should include an explicit table name as the first argument"). Suggested form:
`await ctx.db.patch("<table>", existing._id, args);`.

**Limits:** We confirmed the example exists, but we have **not** shown that our
agent read it before writing the flagged code. Our log classifies that finding
as "other", not as a docs problem. Report it only as a consistency fix.
