# Planning Poker

A web application for agile estimation. Team members join a shared room, vote privately on a work item, reveal the votes together and agree on an estimate.

## Overview

- **Frontend** — this repository. A static web application, deployed to GitHub Pages.
- **Backend** — an existing service whose source lives outside this repository. The team changes it when a backlog feature needs new capabilities. The frontend talks to it over WebSocket as described in the [API contract](docs/api-contract.md), which is updated together with every backend change.
- **Scope** — features, UI and behaviour are defined in the project backlog. Epics, stories and acceptance criteria are the source of truth for what the application does.

## Prerequisites

- Node.js 22 (22.12 or newer) and npm; `.nvmrc` selects Node 22 for nvm users
- Latest [VS Code](https://code.visualstudio.com/)
- GitHub Copilot licence and the GitHub Copilot Chat extension installed in VS Code
- Any modern web browser

Preflight check: Copilot Chat must reply to `Hello`.

## Getting started

1. Clone the repository.
2. Open it in VS Code.
3. Open Copilot Chat and start working with the agent.
4. Run `npm ci` to install the locked dependencies.
5. Run `npm run dev` and open <http://127.0.0.1:5173>.

If you use nvm, run `nvm use` before installing dependencies. No backend setup
or environment file is needed; room connections use the existing live backend.
To try backend changes that are not deployed yet, run a local mock backend and
start the dev server with `VITE_BACKEND_URL` set to its WebSocket URL, for
example `ws://127.0.0.1:8787/ws`. This setting is ignored in production builds.
Do not open the source HTML through `file://`; Vite serves and compiles it.
The project `.npmrc` and lockfile use public npm packages; contributors and
GitHub Actions do not need private package-registry credentials.

## Project structure

| Path | Contents |
|---|---|
| `index.html` | Vite HTML entry point |
| `src/main.js` | Vue application bootstrap |
| `src/App.vue` | Landing page and room templates, with application styles |
| `src/useRoom.js` | WebSocket room lifecycle and reactive state |
| `src/assets/` | Image assets processed by Vite |
| `tests/` | Focused Node.js room lifecycle tests |
| `package.json` | Dependencies and local development commands |
| `vite.config.js` | Vue plugin, local servers, and portable asset paths |
| `docs/` | Project documentation, including the [API contract](docs/api-contract.md) |
| `.agents/skills/` | Agent skills |
| `AGENTS.md` | Instructions for AI agents working in this repository |

## Deployment

The [GitHub Pages deployment workflow](.github/workflows/deploy-pages.yml) uses
Node 22, runs `npm ci`, tests, and builds the application, then publishes only
`dist/` when changes are pushed to `main`. It can also be started manually from
the repository's Actions tab. Select **GitHub Actions** as the Pages source in
the repository settings.

Vite's `base: "./"` generates relative asset URLs, so the same build works at
the site root or a GitHub Pages repository subpath without hardcoding the
repository name. Room links use query parameters, not server-side routes.
There is no server-side rendering or Pages rewrite requirement.

To check the production build locally, run `npm run build`, then
`npm run preview` and open <http://127.0.0.1:4173>. The dev and preview servers
use fixed ports and fail clearly if a port is occupied. Press Ctrl+C to stop.

## How we work

- Use the [implement-ticket skill](.agents/skills/implement-ticket/SKILL.md) to
  implement a Story from current GitHub requirements through architecture
  decisions, a feature branch, validation, and independent review.
- Build the frontend with Vue 3 single-file components and Vite. Dependencies
  are managed through npm and the committed lockfile; no CDN runtime is needed.
- Render on the client only. Do not use server-side rendering, because the site is hosted as static files on GitHub Pages.
- Keep the application deployable to GitHub Pages as static files, and update the deployment workflow if the application adds files or a build step.

## Running the room application

Use the local Vite dev server, or deploy the generated `dist/` directory to a
static host. Vue and application assets are bundled in the build.

Select **Start a new room** or open a `?room=` link to join; no name entry is
needed. Each connection receives a randomly generated pirate name, sent to the
backend within its 1–32 character limit. An avatar is derived from the
backend-assigned participant ID, so everyone sees the same accessible avatar
beside that person's roster entry and revealed vote. **Rejoin room** and fresh
connections after a server restart generate a new pirate name and derive the
avatar again from the fresh participant ID; the backend still treats each
connection as a fresh session.
Query links work on GitHub Pages without server-side routing.

The live roster distinguishes duplicate names by participant ID and marks the
current host. Leaving closes the WebSocket. Rejoining or reloading creates a new
participant, with no previous vote or guaranteed host role. Server shutdown
retries wait three seconds; other failures offer manual rejoining. Fibonacci
voting and host-only reveal/results are implemented. Participants can change
their card until the reveal; only the latest vote counts and others still see
only a face-down card. After the reveal, votes lock until the host selects
**Clear votes and vote again**, which resets the round on the same item. A
vote that the server does not confirm within 10 seconds is reported as not
recorded and the stalled connection is closed so the participant can rejoin.
The deck includes Fibonacci, question-mark and coffee-break cards.

Story #11 (agreed values) is built against the *proposed* extension in the
[API contract](docs/api-contract.md), which the live backend does not support
yet. When a backend sends the extension's `items` field, everyone sees an
item counter and the agreed value for each earlier item, and after the reveal
the host can choose the agreed value and then start the next item. Against the
live backend these controls stay hidden and the room works as before. The
remaining Epic features are not implemented.

**Known limitation (AC08):** browser JavaScript cannot distinguish the backend's
HTTP 403 rejection of a full room from other WebSocket handshake failures.
Against the current backend, the page truthfully says the room *may* be full.
A definitive full-room message remains blocked by the API contract.

## Validation

Run `npm test` for focused room lifecycle tests using Vue reactivity and
simulated sockets, and `npm run build` to compile the Vue templates and produce
the deployable static site. Validate the room roster and host handover in
separate browser tabs against the live backend as well.
