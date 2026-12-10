---
name: implement-ticket
description: Implement a GitHub Story end to end, from current requirements and architecture decisions through a feature branch, focused code changes, validation, and independent review. Use when asked to implement a ticket or Story, implement the first Story of an Epic, or reimplement a ticket after decisions change.
---

# Implement Ticket

Deliver one agreed Story without expanding its scope. This workflow implements
application code; use `backlog-assistant` separately when requirements need
refinement or GitHub tickets need changes.

## Rules

- Read current requirements and repository decisions on every invocation.
  Previous implementations, session summaries, and local ticket copies are
  context, not proof that today's requirements are unchanged.
- Follow the repository's architecture. Do not equate static hosting with
  "no build step": a built client-side application can also be static.
- Resolve material architecture and behaviour decisions before implementing.
  Do not silently choose a repository layout, library-loading strategy, or
  toolchain that changes how contributors develop and deploy the application.
- Preserve unrelated work. Do not reset, stash, overwrite, or commit someone
  else's changes to make the workflow easier.
- Do not invent backend capabilities, acceptance criteria, or workarounds.
  A blocked criterion is not a passed criterion.
- Do not commit, push, create a pull request, or edit GitHub issues or project
  fields unless the user requests that action. Branch creation is part of
  implementation.
- Ask clarifying questions with the available user-question tool, then wait.
  Ask only for decisions that cannot be recovered from authoritative sources.

## 1. Establish current context and the target Story

1. Inspect the worktree, current branch, and Git remote with read-only commands.
   Read applicable repository instructions, [README](../../../README.md),
   and relevant architecture or decision documents.
2. Resolve GitHub context from `.backlog/config.json`, using its repository
   override or the Git remote. Follow the read-only fetch guidance in
   [backlog-assistant](../backlog-assistant/SKILL.md) and its
   [GitHub CLI reference](../backlog-assistant/references/github-cli.md).
   Use `gh`; require only the permissions needed for the actual read operation.
3. Fetch the current Story body and comments, its parent Epic, and relevant
   linked test scenarios. GitHub Issues are authoritative; do not rely solely
   on cached local Markdown.
4. If asked for the first Story of an Epic, use the Epic's native sub-issue
   ordering, not the smallest issue number in the repository. Check existing
   implementation and prerequisites. If the Epic or intended starting Story
   is ambiguous, ask rather than selecting an unrelated ticket.
5. Extract acceptance criteria, technical notes, dependencies, exclusions, and
   explicit decisions. For reimplementation, identify what changed and what
   should be preserved. Do not automatically implement the entire Epic.

## 2. Resolve architecture, scope, and blockers

Read the affected code and supported integration contract before designing
changes. In Planning Poker, read the [API contract](../../../docs/api-contract.md)
for every backend integration.

- Reuse the established framework, helpers, layout, and toolchain unless a
  current decision explicitly requires changing them.
- If architecture is not settled, present the smallest viable options and a
  recommendation, and get confirmation before adding tooling. Cover library,
  dependency management, source layout, build/test commands, and deployment.
  For example, a Vue browser runtime and Vue with Vite are different contributor
  workflows; choosing Vue alone does not settle that decision.
- Check that every required backend capability exists. If not, explain the
  precise conflict and ask whether to agree a backend change, explicitly defer
  the criterion, or pause. Never change the contract to pretend an unsupported
  capability already exists.
- Use current recorded decisions where they resolve a question. Do not ask
  again unless the new request or evidence conflicts with them.
- Summarise the target Story, agreed approach, affected paths, checks, and any
  blocked criteria. A tool or live-service limitation must remain visible in
  the implementation and final report.

## 3. Create the implementation branch

Create a focused branch before modifying application files, conventionally
`feat/<issue-number>-<short-slug>`, unless the repository defines another pattern.

- Start from the user's requested base, or the current branch when it is the
  appropriate implementation base. Do not silently fetch, pull, or switch to a
  different base.
- If already on the matching branch, reuse it. If the name exists elsewhere,
  inspect its relationship to the task before switching or choosing another.
- Preserve a dirty worktree. Stop and ask only when changes conflict with the
  task or make the base ambiguous.
- Verify the resulting branch. If the sandbox denies the operation, report the
  blocked path and request a sandbox-policy update; do not work around it.
- If the user explicitly says to start with branch creation, do that before
  other workflow steps, after the minimum worktree and base checks.

## 4. Implement the agreed Story

1. Map each acceptance criterion and checkable technical note to the affected
   code and a concrete validation check. Track blocked requirements separately.
2. Search for prior art before adding logic. Make the smallest coherent change
   that fully delivers the agreed behaviour and keeps dependent call sites
   consistent.
3. Keep integration contract-compliant and errors visible. Do not substitute
   local fake state, unsupported messages, or success-shaped fallbacks.
4. Add a few focused tests for introduced or fixed behaviour using existing
   tooling. Add tooling only when the agreed approach requires it, not merely
   to run a proxy check.
5. Update directly affected setup, architecture, and integration documentation.
   Record any agreed framework/loading/layout choice in the repository's
   architecture guidance.
6. Keep deployment consistent with source layout and build output. For
   Planning Poker, publish static browser files to GitHub Pages, with no
   dependency on server-side rendering, SPA rewrites, or a new local backend.
7. Do not modify unrelated Stories, local backlog ignore rules, transcripts,
   or credentials. Do not claim planned Epic functionality is implemented.

## 5. Validate the requirements

- Run the smallest existing tests, syntax/type checks, and build covering the
  change. If a build was introduced, validate its actual deployable output.
  Do not invent install, lint, or build commands for a build-free repository.
- Check measurable requirements and observable behaviour, not just syntax or
  the presence of code. Include relevant boundaries and failure paths.
- For UI changes, use a modern browser. For shared rooms, use separate host
  and participant tabs in a disposable room against the live backend.
- Select checks appropriate to the Story: identity and full snapshots,
  duplicate names, host departure, reconnects, invalid inputs, visible errors,
  and, where voting is affected, privacy and reveal/reset permissions.
- Distinguish live checks from simulations. Record what was not verified and
  why. Do not report a simulated backend restart as a live restart.
- Close disposable sessions, stop temporary helpers, and remove only in-scope
  scratch files. Keep requested persistent services running only when allowed.

## 6. Obtain independent review and correct findings

Use the [code-review skill](../code-review/SKILL.md) with a separate reviewing
agent. Hand it:

- Original Story, acceptance criteria, exclusions, and agreed decisions
- Current architecture and backend limitations
- Changed paths and the exact diff or commit boundary
- Checks performed, results, and remaining validation gaps

Keep the review read-only and scoped to this change. Correct actionable
findings, rerun affected checks, and return the fixes to the same reviewer for
verification. Do not mark work review-approved with unresolved findings or
required validation outstanding.

If no separate reviewer is available, state that limitation and perform a
clearly labelled self-review; do not call it independent.

## 7. Report the outcome

Respond briefly with:

- Story and implementation branch
- Behaviour delivered and any architecture/setup change
- Validation performed and independent review result
- Blocked criteria, unverified checks, and remaining dependencies
- Whether changes are uncommitted, committed, or pushed

Use `Complete` only when all agreed requirements and required checks are
satisfied. If a criterion was explicitly deferred, describe the supported
subset and the remaining blocker rather than claiming the full Story is done.
