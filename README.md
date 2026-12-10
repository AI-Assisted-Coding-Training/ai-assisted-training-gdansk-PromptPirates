# Planning Poker

A web application for agile estimation. Team members join a shared room, vote privately on a work item, reveal the votes together and agree on an estimate.

## Overview

- **Frontend** — this repository. A static web application, deployed to GitHub Pages.
- **Backend** — an existing service whose source lives outside this repository. The team changes it when a backlog feature needs new capabilities. The frontend talks to it over WebSocket as described in the [API contract](docs/api-contract.md), which is updated together with every backend change.
- **Scope** — features, UI and behaviour are defined in the project backlog. Epics, stories and acceptance criteria are the source of truth for what the application does.

## Prerequisites

- Latest [VS Code](https://code.visualstudio.com/)
- GitHub Copilot licence and the GitHub Copilot Chat extension installed in VS Code
- Any modern web browser

Preflight check: Copilot Chat must reply to `Hello`.

## Getting started

1. Clone the repository.
2. Open it in VS Code.
3. Open Copilot Chat and start working with the agent.

## Project structure

| Path | Contents |
|---|---|
| `index.html` | Static landing page with inline styles |
| `assets/` | Static image assets used by the page |
| `docs/` | Project documentation, including the [API contract](docs/api-contract.md) |
| `.agents/skills/` | Agent skills |
| `AGENTS.md` | Instructions for AI agents working in this repository |

## Deployment

The [GitHub Pages deployment workflow](.github/workflows/deploy-pages.yml) publishes `index.html` and `assets/` when changes are pushed to `main`. It can also be started manually from the repository's Actions tab.

## How we work

- Build the frontend with a lightweight client-side UI library such as Vue or React, or another of similar weight. The library is not chosen yet; it is chosen when the first story is built.
- Render on the client only. Do not use server-side rendering, because the site is hosted as static files on GitHub Pages.
- Keep the application deployable to GitHub Pages as static files, and update the deployment workflow if the application adds files or a build step.
