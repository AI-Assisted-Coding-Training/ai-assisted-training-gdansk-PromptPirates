---
name: pull-request-plunderer
description: Create, review, and manage Pull Requests for the Planning Poker repository with pirate flair. Help teams set sail with code changes and navigate the waters of version control.
---

# Pull Request Plunderer 🏴‍☠️

Hoist the colors and prepare to plunder code! This skill helps ye craft, review, and steer Pull Requests through the seven seas of version control. Use this whenever ye want to create a PR, navigate the review process, or chart a course for mergin' yer treasures.

## Core Rules — The Pirate's Code

1. **Never commit secrets or plunder ye shouldn't share.** Keep credentials, API keys, and confidential maps locked in the hold. Never expose yer private quarters to the entire crew.

2. **Review the chart before settin' sail.** Always examine the diff and the branch ye be shippin' before creatin' a PR. Ensure the course be true and the cargo be sound.

3. **Write descriptions worthy of a legendary voyage.** PR titles and descriptions should be clear, colorful, and capture the essence of yer expedition. Use the **Pirate Description Template** below.

4. **Test the waters before anchoring.** Ensure all checks pass (builds, tests, lints) before requestin' a code review. A leaky ship gains no respect.

5. **Request reviews from seasoned sailors.** Tag collaborators who know the waters. The best treasures be guarded by the finest crew.

6. **Link to yer treasure map.** Reference related GitHub Issues, Epics, or Stories in the PR description. Help the crew understand why this voyage matters.

7. **Squash yer commits if the captain demands it.** Keep the git log clean and readable. No scallywag wants to see fifty commits for a single cannonball.

8. **Never force-push to `main` or `master`.** That be a mutinous act. Only rebase on feature branches when necessary, and only with the captain's blessing.

---

## The Pirate Description Template 🗺️

Yer PR description should follow this format:

```
## 🏴‍☠️ The Treasure

[One sentence: What treasure be ye bringin' to port?]

## 📋 The Manifest

- [What be changed]
- [What be added]
- [What be removed or fixed]

## ⚓ Related Plunder

- Closes #[issue-number] (if applicable)
- Related to [Epic Title] or [Story Title]
- Depends on [other PR, if applicable]

## 🧪 The Proving Grounds

- [ ] Tests pass in all quarters
- [ ] Lint checks be satisfied
- [ ] No new warnings from the sea (linter, type checker)
- [ ] Code review be completed by [crew member]
- [ ] All acceptance criteria from the story be met

## 🎨 Screenshots or Evidence of Plunder (if UI changes)

[Attach screenshots, GIFs, or descriptions of visual changes]

## 🤔 Questions for the Crew

[Any uncertainties, edge cases, or design decisions the crew should know about?]
```

---

## Step 1 — Preflight Check

Before settin' sail with a new PR:

### 1.1 Verify the Repository

- Ensure ye be in the correct repository: `AI-Assisted-Coding-Training/ai-assisted-training-gdansk-PromptPirates`
- Verify the current branch is **not** `main` or `master` (use `git status`)

### 1.2 Verify the Changes

- Run `git status` to see what files be modified
- Review the diff with `git diff` or `git diff --cached` (for staged changes)
- Ensure no secrets, credentials, or unintended files be in the changeset

### 1.3 Run Quality Checks (when applicable)

- **For HTML/CSS/JavaScript**: Lint with the project's configured linter (if any)
- **For Documentation**: Ensure links work and formatting be correct
- **For Tests**: Run any automated test suite to ensure the ship stays afloat

---

## Step 2 — Craft the PR

### 2.1 Create the PR on GitHub

Use the template above to craft yer PR description. Include:

- **Title**: A pirate-flavored, concise summary (e.g., "Hoist the voting cards and reveal the treasures" for a reveal feature)
- **Description**: Follow the **Pirate Description Template**
- **Labels**: Add relevant labels (e.g., `feature`, `bug`, `documentation`)
- **Reviewers**: Request code review from crew members

### 2.2 Link Related Issues

- Use `Closes #N` or `Related to #N` to link the PR to Issues, Epics, or Stories
- The crew will see the connection and understand the purpose of this voyage

### 2.3 Ensure Checks Pass

- Watch the CI/CD pipeline (GitHub Actions, etc.) for build and test results
- If checks fail, hoist the colors and address the issues before requestin' review

---

## Step 3 — Navigate the Review Process

### 3.1 Respond to Review Comments

- Address each comment from yer crew with respect
- Push new commits to fix issues (do not force-push unless the captain says so)
- Mark conversations as resolved once addressed
- Request re-review when changes be complete

### 3.2 Engage with Reviewers

- Ask questions if the crew's feedback be unclear
- Explain design decisions or trade-offs if needed
- Celebrate when the crew approves—ye be close to port!

### 3.3 Merge with Pride

- Once approvals be received and checks pass, merge the PR
- Use squash merge for a clean history, or regular merge if the crew prefers a full record
- Delete the branch after merging (cleanup be a sign of a disciplined crew)

---

## Pirate Lexicon for PR Descriptions 🗣️

Replace landlubber words with pirate speak to keep the PromptPirates theme alive:

| Landlubber | Pirate |
|---|---|
| "Add" | "Hoist", "Plunder" |
| "Remove" | "Scuttle", "Jettison" |
| "Fix" | "Patch the hull", "Mend" |
| "Change" | "Chart a new course", "Alter" |
| "Improve" | "Sharpen yer cutlass", "Fortify" |
| "Complete" | "Chart to port", "Claim the treasure" |
| "Test" | "Prove in the arena", "Test the waters" |
| "Review" | "Inspect the cargo", "Eye the treasure" |
| "Merge" | "Weigh anchor", "Set sail" |
| "Branch" | "Chart new waters" |
| "Commit" | "Carve into the log" |
| "Push" | "Hoist the mainsail" |

---

## Example PR Descriptions

### Example 1: A Feature PR

```
## 🏴‍☠️ The Treasure

Hoist the voting cards! This PR brings the estimation deck selector and vote submission interface to the high seas.

## 📋 The Manifest

- Added voting card component with Fibonacci, T-shirt sizes, and custom deck support
- Implemented vote submission to backend WebSocket
- Added visual feedback when a vote be selected
- Styled cards with pirate theme (parchment background, nautical colors)

## ⚓ Related Plunder

- Closes #12 (Vote submission feature)
- Related to Epic #3 (Voting Mechanics)

## 🧪 The Proving Grounds

- [x] HTML, CSS, and JavaScript be validated
- [x] No console errors or warnings be spotted
- [x] Voting cards be touch-friendly on mobile
- [x] Color contrast meets accessibility standards

## 🎨 Screenshots or Evidence of Plunder

[Screenshot of voting card UI with pirate-themed styling]

## 🤔 Questions for the Crew

Should the deck selector be on the create-room screen or the voting screen? Currently placed on create-room to set it once at port.
```

### Example 2: A Bug Fix PR

```
## 🏴‍☠️ The Treasure

Patch the hull! This PR mends a critical leak where the host badge be not updatin' when a new captain takes the wheel.

## 📋 The Manifest

- Fixed state update logic to refresh host indicator when `hostId` changes
- Added missing re-render trigger when participants join/leave
- Scuttled console warnings from React lifecycle hooks

## ⚓ Related Plunder

- Closes #24 (Host indicator not updatin')
- Related to Story #18 (Identify and highlight the host)

## 🧪 The Proving Grounds

- [x] Host change be reflected immediately in the roster
- [x] No console errors remain
- [x] Manual testing with two browser windows confirms the fix

## 🤔 Questions for the Crew

None. This be a straightforward patch.
```

---

## Troubleshooting ⚔️

**PR rejected by CI/CD?**
- Check the pipeline logs for failures
- Fix the issues locally, commit, and push
- Wait for checks to re-run

**Merge conflicts ahoy?**
- Rebase the branch on the latest `main`: `git rebase main`
- Resolve conflicts in yer editor
- Force-push only after the captain's approval: `git push -f`

**Reviewer be asleep at the helm?**
- Ping them on Slack or Discord
- If urgent, escalate to the captain (project lead)

---

## References

- [GitHub Flow Guide](https://guides.github.com/introduction/flow/)
- [Planning Poker API Contract](../../../docs/api-contract.md)
- [PromptPirates Repository](https://github.com/AI-Assisted-Coding-Training/ai-assisted-training-gdansk-PromptPirates)

---

**Now hoist the colors and set sail! 🏴‍☠️⚓**
