# Afaq Markets

A React and TypeScript market dashboard being built in small, reviewable steps.
The current app includes an Ejada-inspired responsive shell, English and Arabic with
RTL, and sign-in against the capital-market backend. Market data is not connected yet.

## Run locally

Requirements: npm and Node.js 22.22.2+ (22.x), 24.15+ (24.x), or 26+.

1. Set up and start the [capital-market backend](https://github.com/tarekhassan410/capital-market-be)
   using its README. Configure a local `JWT_SECRET` and demo database as described
   there; its default local address is `http://127.0.0.1:8080`.
2. In this repository, run:

   ```bash
   npm install
   cp .env.example .env.local
   npm run dev
   ```

3. Open the URL printed by Vite and sign in with the seeded demo account documented
   in the backend README. If the backend runs elsewhere, adjust `VITE_API_PROXY_TARGET`
   in `.env.local` and restart Vite.

Run `npm test` for focused tests,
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

The Vite development server proxies `/api` requests and WebSocket upgrades to the
backend configured by `VITE_API_PROXY_TARGET`. `VITE_BASE_URL` must be a same-origin
path. For a production deployment, configure a same-origin `/api` reverse proxy
with WebSocket upgrade support and TLS. Do not commit `.env.local` or provider
credentials. Provider credentials belong on the backend, not in browser code.

The demo keeps access and refresh tokens in browser session storage for the current
tab and refreshes access on authenticated requests. Tokens in browser storage remain
exposed to JavaScript and are not a production authentication design. The existing
backend's logout endpoint does not revoke its stateless tokens, and its demo MFA
endpoints do not enforce real MFA; this app does not present them as security features.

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
