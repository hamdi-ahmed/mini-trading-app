# Mini Trading App

A planned React and TypeScript market dashboard using the existing capital-market
backend. The first commit establishes the repository and AI workflow; the application
has not yet been scaffolded and cannot be run yet.

## Planned scope

- US and Saudi stock lists, stock details and historical charts.
- A backend-persisted stock watchlist.
- Mutual-fund and bot browsing, plus a compact market heatmap.

The existing US market-data gateway requires authentication, a live-data entitlement
and backend-configured Alpaca credentials. It supports US equities only. Saudi and fund
data will be identified as snapshots or illustrative where appropriate. Trading and
bot controls are outside the planned scope.

## Configuration

After the application is scaffolded, copy `.env.example` to `.env.local` and adjust
the local backend address if needed. Do not commit `.env.local` or provider
credentials. Provider credentials belong on the backend, not in browser code.
Application and backend run instructions will be added with their implementation.

## AI workflow

The repository includes project-specific Copilot configuration:

- `.github/copilot-instructions.md`: shared development rules.
- `.github/instructions/frontend.instructions.md`: frontend-specific conventions.
- `.github/skills/market-data/SKILL.md`: live-data and watchlist integration guidance.
- `.github/prompts/implement-feature.prompt.md`: a repeatable feature workflow.
- `.github/agents/feature-review.agent.md`: a focused review agent.

Changes are intended to be implemented, verified and reviewed in small commits.
