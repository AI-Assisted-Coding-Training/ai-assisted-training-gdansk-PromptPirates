# Agent Guide

## Project and current state

- Planning Poker is a web application for agile estimation: participants join a room, vote privately, reveal votes, and agree on an estimate.
- This repository owns the static frontend. The backend is an existing service whose source is not in this repository; the team owns it and changes it when a backlog feature needs new capabilities. Integrate with it through the API contract.
- The repository contains a Vue + Vite landing page and shared-room entry with a live roster, Fibonacci and special-card voting, vote changes before the reveal, and host-only reveal and clear, plus project documentation, backlog configuration, and agent skills. Agreed values per item (Story #11) are built against a proposed, not-yet-deployed API contract extension and stay hidden against the live backend. The other Epic features are not implemented. Do not describe planned functionality as implemented.
- GitHub Pages is the documented deployment target.

## Sources of truth

- Read [README.md](README.md) for the project overview and development constraints.
- Use the project backlog's Epics, Stories, and acceptance criteria for feature scope, UI, and behaviour. Do not infer approved scope from examples in templates or the API contract.
- Read [docs/api-contract.md](docs/api-contract.md) before implementing or changing backend integration. It defines the supported protocol; do not use messages or capabilities it does not document. When a feature needs a backend change, define the change and update the contract first, then build the frontend against it.
- If requirements conflict with the architecture or API contract, surface the conflict before implementing an unsupported workaround.

## Architecture

- Build the frontend with Vue single-file components and Vite. Application bootstrap is in `src/main.js`, templates and styles in `src/App.vue`, and room logic in `src/useRoom.js`. Use npm and the committed lockfile for dependencies; do not add a CDN or vendored Vue runtime.
- Render on the client only. Do not use server-side rendering, or frameworks that need a server to render pages, because the site is hosted as static files on GitHub Pages.
- Keep the application deployable to GitHub Pages as static files. The [deploy workflow](.github/workflows/deploy-pages.yml) installs dependencies, runs tests, builds with Vite, and publishes `dist/`. Keep it consistent with any setup or build changes.
- Keep the setup small and maintainable. Use the existing Vite toolchain rather than introducing additional build systems.
- Keep Vite's relative asset base (`"./"`) so builds work at the site root and at GitHub Pages repository subpaths.
- Keep the frontend compatible with static GitHub Pages hosting. Do not assume server-side routing or SPA rewrites are available.
- Do not add a backend, database, authentication service, or persistence layer to this repository. Features that need new backend capabilities are delivered as changes to the existing backend and its contract, not as workarounds in the frontend.

## Visual style

- Style the frontend with a pirate theme, consistent with the PromptPirates identity.
- Use nautical colours, parchment-inspired surfaces, and restrained pirate motifs while keeping text readable, controls clear, and contrast accessible.
- Keep pirate styling presentation-only; it must not change backlog-defined behaviour or obscure voting and room controls.

## Repository map

| Path | Purpose |
|---|---|
| [index.html](index.html) | Vite HTML entry point |
| [src/](src/) | Vue application, room logic, and image assets |
| [package.json](package.json) | Dependencies and development commands |
| [vite.config.js](vite.config.js) | Vue plugin and local/build configuration |
| [tests/](tests/) | Focused Node.js room lifecycle tests with simulated sockets |
| [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) | GitHub Pages deployment workflow |
| [README.md](README.md) | Project overview, setup, architecture, and deployment target |
| [docs/api-contract.md](docs/api-contract.md) | WebSocket protocol, validation, errors, and backend lifecycle |
| [.backlog/config.json](.backlog/config.json) | Project name, GitHub organisation, and shared project number |
| [.agents/skills/](.agents/skills/) | Local agent workflows and their reference documents |
| [transcripts/in/](transcripts/in/) | Incoming transcripts |
| [transcripts/out/](transcripts/out/) | Generated discussion summaries |
| [transcripts/archive/](transcripts/archive/) | Successfully processed originals |

## Backend integration rules

The following are key invariants, not a replacement for the full [API contract](docs/api-contract.md).

- Connect to `wss://planning-poker-backend-ymq7.onrender.com/ws` with encoded `room` and `name` query parameters, plus optional `deck`.
- Validate inputs against the contract: room IDs follow its lowercase alphanumeric/dash format and length bounds; trimmed names are 1-32 characters; optional deck identifiers are at most 32 characters after trimming.
- The first connection creates the room and becomes host. Only that connection can set the room's deck; an absent deck is omitted from server state, not defaulted by the backend.
- Handle `welcome`, `state`, and `error`. Store the `userId` from `welcome`; each `state` is a complete snapshot and must replace, not merge with, previous room state.
- Determine the current host by comparing the assigned user ID with `state.hostId`. Host ownership can change when someone disconnects.
- Send only the supported actions: `vote` with a string `value`, `reveal`, and `reset`, plus the proposed `agree` action only when `state.items` is present (see the contract's proposed extension). Vote values must be 1-64 characters after trimming; numeric JSON values are invalid.
- Votes remain private until reveal: `votes` is `null` beforehand, while `users[].hasVoted` indicates participation. Do not expose local vote values to other participants before reveal.
- Re-voting is allowed before reveal; voting is locked after reveal until reset. Reveal and reset are host-only. Surface server errors rather than assuming a UI action succeeded.
- There is no `leave` action: close the WebSocket to leave.
- Backend room state is in memory only. Reconnecting creates a fresh user identity with no retained vote or guaranteed host role; never imply session restoration.
- Follow the contract's reconnect guidance, including a short delay after `1001 "server_shutdown"`, while treating every successful connection as a new session.
- Use user IDs, not display names, as participant identity; duplicate display names are allowed.
- Render participant names, vote values, and server messages as text rather than interpolating them into HTML.
- The HTTP `/health` endpoint has no CORS headers. Do not depend on cross-origin browser fetches to it as a frontend readiness check.

## Backlog and agent workflows

- Read the relevant skill and references before performing its workflow:
  - [implement-ticket](.agents/skills/implement-ticket/SKILL.md): implement or reimplement a Story after checking current requirements, architecture decisions, branch setup, validation, and independent review.
  - [backlog-assistant](.agents/skills/backlog-assistant/SKILL.md): create, refine, break down, or fetch Epics and Stories.
  - [process-transcripts](.agents/skills/process-transcripts/SKILL.md): summarise incoming transcripts, then archive successfully processed originals.
  - [grilling](.agents/skills/grilling/SKILL.md): stress-test a plan or decision through an interview.
  - [code-review](.agents/skills/code-review/SKILL.md): independently review completed development before handoff or merge.
- Use [.backlog/config.json](.backlog/config.json) for GitHub project context rather than copying example values from skill documentation. Resolve the repository from its configured override or Git remote.
- GitHub Issues are the source of truth for tickets. Local ticket Markdown belongs under `.backlog/` and must not be committed.
- Backlog work creates or edits tickets, not application code. Use native GitHub issue numbers, Epic/Story types, and native sub-issue links as described by the skill.
- Use the `gh` CLI for GitHub operations. Complete the backlog skill's review and explicit `approve` gate before any GitHub write; do not publish tickets or project changes merely because local files were prepared.
- Treat discussion summaries as context, not automatically approved backlog scope. Do not invent requirements or turn unresolved questions into settled decisions.

## Working and validation

- Keep changes focused on the requested story or task and preserve existing behaviour.
- After an implementing agent finishes development, hand the original requirements, changed paths or commit range, and validation results to a separate reviewing agent using the [code-review skill](.agents/skills/code-review/SKILL.md). If a separate agent is unavailable, state that limitation and perform a clearly labelled self-review rather than claiming independent review.
- Return review findings to the implementing agent for correction, then have the reviewer verify the fixes. Do not describe the work as review-approved while findings or required validation remain unresolved.
- Update directly affected documentation when changing architecture, setup, or integration assumptions. Change the backend contract only together with an agreed backend change, never silently to fit frontend code.
- Use Node 22 (`.nvmrc`), `npm ci` to install dependencies, `npm run dev` for local development, `npm test` for focused room lifecycle tests, and `npm run build` to validate templates and deployment output. `npm run preview` serves the production build. No lint command is defined. Simulated socket tests do not replace live-browser checks.
- For documentation-only changes, check consistency with existing documentation and that relative links resolve.
- Once application code exists, validate the affected acceptance criteria in a modern browser. For room interactions, use separate browser tabs or windows to verify host and participant behaviour against the live backend.
- As applicable to the change, check private voting, re-voting, reveal/reset permissions, host departure, reconnect identity changes, invalid inputs, and visible connection/server errors. State explicitly which checks were performed and which could not be verified.

## Local data and version control

- Preserve the ignore rules in [.gitignore](.gitignore): local backlog files and transcript inputs, summaries, and archives are intentionally untracked.
- Keep `.backlog/config.json` and the transcript directories' `.gitkeep` files tracked.
- Keep `package-lock.json` tracked; do not commit `node_modules/` or `dist/`.
- Do not commit raw transcripts, generated summaries, local ticket copies, credentials, or temporary extraction files.
