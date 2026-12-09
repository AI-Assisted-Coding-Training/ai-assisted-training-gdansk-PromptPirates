---
name: story-test-cases
description: Write a small, refined set of BDD (Given/When/Then) test scenarios that proves a refined Story's acceptance criteria. Use whenever the user asks for test cases, test scenarios, a test plan, or verification steps for a Story or for all the Stories in an Epic.
---

# Story Test Cases (BDD)

Turn a refined Story into the **smallest set of BDD scenarios that proves every acceptance criterion** (AC) and every checkable technical note (TN). Scenarios are written in Gherkin (Given/When/Then) for a manual tester, and each one is tagged so it traces back to the requirements it proves.

**Never implement code changes and never write to GitHub.** Test cases are local files only.

## Rules

1. **Prove the ACs, do not widen scope.** Every scenario maps to at least one AC or technical note. Every AC is covered by at least one scenario. Do not invent behaviour the Story, its Epic or the API contract does not state.
2. **Stay inside the Story.** Do not test behaviour that another Story owns, or anything under the Story's `Out of Scope`. List those under "Not covered here" with the Story that owns them.
3. **One behaviour per scenario, packed through data.** A scenario has one `When`. Put variations in data tables or a `Scenario Outline` with `Examples` (for example one vote set that proves ordering, ties and the extremes of the deck) instead of writing a scenario per value, per participant count or per browser.
4. **Use real facts.** Take expected messages, limits and rules from [docs/api-contract.md](../../../docs/api-contract.md) and the Story. Quote server messages exactly. Where the Story does not say, record an open question instead of guessing.
5. **Write declarative, business-level steps.** Describe what the participant does and sees, not buttons, selectors or code. Refer to participants by role (`the host`, `P2`, `P3`), one browser tab or window each. Keep steps observable; where a technical note can only be checked in the browser tools, say so in the step ("checked in the browser tools").
6. **Be honest about what cannot be checked by hand.** Tag scenarios that need a workaround or special setup (raw connection from the browser console, a backend restart, a room at its size limit) with `@manual-setup` and explain it in a `#` comment. Never claim a scenario was run; these are written, not executed.

## Workflow

### 1. Load the Story

- Read the local Story file in `.backlog/tickets/` (name pattern `story-<N>-<slug>.md`). If it is missing, fetch issue `#N` from GitHub read-only with `gh issue view` and save it there first.
- Read its parent Epic locally for scope, and the API contract for backend rules.
- For several Stories (for example "all Stories in the Epic"), read all of them before writing any scenario, so each Story's `Not covered here` points to the right owner.

### 2. Plan the scenarios

1. List the ACs and number the Story's technical notes `TN01`, `TN02`, ... in the order they appear.
2. Group ACs that can be proved from the same starting state. Draft one scenario per behaviour, in this order: setup and visibility, the main behaviour, ordering or data rules, empty and edge states, refusals and errors, then technical notes (identity, text safety, privacy).
3. For each technical note not already proved, add the tag to an existing scenario if its behaviour matches, otherwise add a scenario. List notes a manual test cannot check under "Not fully verifiable by hand".
4. Apply the cut test to every scenario: _if I removed it, would an AC or technical note be unproved?_ If not, remove it. Merge scenarios that differ only in data.
5. Aim for roughly one scenario per one to two ACs, and rarely more than twelve per Story. A Story with fewer than four ACs usually needs only two to four scenarios.

### 3. Write the file

Save to `.backlog/tickets/story-<N>-test-cases.md` (untracked; `.backlog/` is gitignored). Never overwrite a differently named file; replace only an earlier version of the same Story's test cases.

Use this layout (omit a section that has nothing to say):

````markdown
# Test cases: #<N> <Story title>

Story: [#<N>](<issue URL>) (Epic #<E>)

## Setup
- Environment, tools, stories this one builds on, assumptions to confirm

## Test cases

```gherkin
Feature: <Story title>
  As the <persona>
  I want <goal>
  So that <outcome>

  Background:
    Given <state shared by every scenario>

  @TC-<N>-01 @AC01 @AC02 @TN01
  Scenario: <What it proves>
    Given <starting state>
    And <more starting state>
    When <the one action or event>
    Then <observable outcome>
    And <observable outcome>

  @TC-<N>-02 @AC03
  Scenario: <What it proves>
    Given the following votes have been cast:
      | participant | vote |
      | the host    | 5    |
    When <the one action or event>
    Then <observable outcome>
```

## Coverage
| Requirement | Scenarios |
|-------------|-----------|
| AC01 <short wording> | TC-<N>-01 |
| TN01 <short wording of the technical note> | TC-<N>-01 |

## Not covered here
- <Behaviour>, covered by #<M>

## Open questions
1. <question the Story leaves open>

## Not fully verifiable by hand
- <scenario or TN>: <why and what is needed>
````

Conventions:
- Scenario IDs are `TC-<story number>-<two digits>`, numbered from 01 with no gaps. Each scenario carries its ID tag first, then a tag for every AC and technical note it proves. Add `@manual-setup` where Rule 6 applies.
- Technical notes are `TN01`, `TN02`, ... in Story order and are treated like ACs for traceability. Only tag notes a manual test can check; list the rest under "Not fully verifiable by hand" with their `TN` number.
- Gherkin keywords stay in English (`Feature`, `Background`, `Scenario`, `Scenario Outline`, `Examples`, `Given`, `When`, `Then`, `And`, `But`). Everything after them is plain business language.
- Use `Background` only for state every scenario shares. Use `Given` for state, `When` for the single action or event, `Then` and `And` for observable outcomes.
- Put expected server messages in double quotes, exactly as the API contract words them. Where the app's wording may differ, say "a clear message such as "…"".
- Use `#` comments for setup caveats (for example "needs a temporary way to set display names") inside the scenario they affect.
- Every AC and every checkable technical note appears in the coverage table.
- The tags and the coverage table must agree: a scenario appears in a table row exactly when it is tagged with that requirement.

### 4. Check before reporting

- Every AC and every checkable technical note is in the coverage table and tagged on at least one scenario.
- Every scenario has an ID tag and at least one AC or technical note tag. A scenario with none is cut.
- The tags on each scenario match the coverage table, in both directions.
- IDs are sequential and cross-references point to scenarios that exist.
- Every scenario has exactly one `When`.
- Nothing tests another Story's behaviour or the Story's `Out of Scope`.
- Open questions are real gaps in the Story, not things you could look up.

### 5. Report

Summarise briefly: where the file is, the scenario count, a one-line proof per scenario, the open questions, and what cannot be verified by hand. For several Stories, give one table of Story, scenario count and file. Do not list every scenario in chat.
