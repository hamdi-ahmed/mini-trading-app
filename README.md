# Afaq Markets

A React and TypeScript market dashboard being built in small, reviewable steps.
The current foundation includes navigation, English and Arabic with RTL, and an
Ejada-inspired responsive shell;
market data and backend integration are not connected yet.

## Run locally

Requirements: npm and Node.js 22.22.2+ (22.x), 24.15+ (24.x), or 26+.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm test` for focused tests,
`npm run lint` to check the code and `npm run build` to type-check and create a
production build.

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
- `src/locales`: typed translations and language state.
- `src/index.css`: shared theme tokens and styles.

Feature-specific types, constants, utilities and components belong next to their
owning feature; promote them to shared code when multiple features need them.
Unavailable navigation actions are disabled until their features are in scope.

## AI workflow

The repository includes project-specific Copilot configuration:

- `.github/copilot-instructions.md`: shared development rules.
- `.github/instructions/frontend.instructions.md`: frontend-specific conventions.
- `.github/skills/market-data/SKILL.md`: live-data and watchlist integration guidance.
- `.github/skills/code-review/SKILL.md`: a repeatable, evidence-led review checklist.
- `.github/prompts/implement-feature.prompt.md`: a repeatable feature workflow.
- `.github/agents/feature-review.agent.md`: a focused review agent.

Changes are intended to be implemented, verified and reviewed in small commits.
