# Mini Trading App

A React and TypeScript market dashboard being built in small, reviewable steps.
The current foundation includes navigation and an Ejada-inspired responsive shell;
market data and backend integration are not connected yet.

## Run locally

Requirements: Node.js 22.22+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm run lint` to check the code and
`npm run build` to type-check and create a production build.

## Planned scope

- US and Saudi stock lists, stock details and historical charts.
- A backend-persisted stock watchlist.
- Mutual-fund and bot browsing, plus a compact market heatmap.

The existing US market-data gateway requires authentication, a live-data entitlement
and backend-configured Alpaca credentials. It supports US equities only. Saudi and fund
data will be identified as snapshots or illustrative where appropriate. Trading and
bot controls are outside the planned scope.

## Configuration

Backend integration is not active yet. When it is added, copy `.env.example` to
`.env.local` and adjust the backend address if needed. Do not commit `.env.local` or
provider credentials. Provider credentials belong on the backend, not in browser code.
Backend run instructions will be added with the integration.

## Structure

- `src/app`: application routes.
- `src/components`: reusable layout and UI.
- `src/features`: market and watchlist feature code.
- `src/index.css`: shared theme tokens and styles.

## AI workflow

The repository includes project-specific Copilot configuration:

- `.github/copilot-instructions.md`: shared development rules.
- `.github/instructions/frontend.instructions.md`: frontend-specific conventions.
- `.github/skills/market-data/SKILL.md`: live-data and watchlist integration guidance.
- `.github/prompts/implement-feature.prompt.md`: a repeatable feature workflow.
- `.github/agents/feature-review.agent.md`: a focused review agent.

Changes are intended to be implemented, verified and reviewed in small commits.
