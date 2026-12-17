# Afaq Markets

A React and TypeScript market dashboard being built in small, reviewable steps.
The current app includes an Ejada-inspired responsive shell, English and Arabic with
RTL, sign-in and stock lists connected to the capital-market backend.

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

## Market lists

- The Saudi list uses the backend's batch quotes for a curated set of stocks. Prices
  are illustrative demo data, not live market prices.
- The overview shows an illustrative Saudi index chart and a US SPY ETF history
  chart from Alpaca IEX. Movers are calculated only from the displayed stock list,
  not the full market.
- The US list resolves a curated set of stocks and combines backend snapshots with
  authenticated streaming updates. A price is marked live only after a fresh
  streaming observation in an open session; disconnected, stale and closed-session
  prices are labeled separately. Alpaca's IEX feed covers one US exchange, not the
  consolidated market.
- US data requires backend-configured Alpaca credentials and an active live-data
  entitlement. The UI shows an error when the service is unavailable; it does not
  invent fallback prices. Search filters only the stocks displayed in the list.
- Stock links open a details page with company information, price history and
  recent trades. Saudi details, history and trades are illustrative. US prices,
  history and trades use Alpaca IEX; company fundamentals use FMP when the backend
  has it configured. Partial or unavailable data is indicated in the UI.
- The currently deployed gateway can time out for an uncached single-stock US
  snapshot. In that case the detail page shows a warning instead of a price;
  history, trades and fundamentals can still load independently.
- Both the market and stock charts offer area and line views. Candlesticks are
  available only when the response contains complete, valid OHLC prices; they
  are never generated from closing prices.
- Market news and article details use the backend's illustrative demo articles.
  The news is not a live news feed.

## Server-state caching

React Query caches REST responses by market, instrument, period and language as
appropriate. The cache is scoped to the current authentication session and is
discarded on sign-out, expiry or a new sign-in; access-token refresh retains it.
Freshness varies by source: US snapshots are fresh for 5 seconds, Saudi prices
for 30 seconds, history and news for 1 minute, and instrument and US company
information for 5 minutes. US snapshots also refresh every 30 seconds while
observed. Stale data is revalidated on relevant events such as navigation,
reconnection or an explicit retry; window focus does not trigger a refresh.
Stale times are not automatic polling intervals.

Streaming is separate from cached snapshots. Previously loaded data may remain
visible when a refresh fails, accompanied by an error and retry action; cached
or disconnected prices are not labeled as live.

## Planned scope

- A backend-persisted stock watchlist.
- Mutual-fund and bot browsing, stock-universe/provider coverage, and a market heatmap.
- Trading and bot controls where supported by the backend.

The existing US market-data gateway supports US equities only. Fund data will be
identified as illustrative where appropriate. Trading and bot controls must use
real backend operations, not simulated client-only actions.

## Configuration

The Vite development server proxies `/api` requests and WebSocket upgrades to the
backend configured by `VITE_API_PROXY_TARGET`. `VITE_BASE_URL` must be a same-origin
path. Set `VITE_MARKET_DATA_GATEWAY_PATH` if the backend gateway is mounted somewhere
other than `/v1/market-data`. For a production deployment, configure a same-origin `/api` reverse proxy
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

Shared `AppButton`, `AppTable` and `EmptyState` components provide consistent
application UI. The button and table use locally generated shadcn/ui primitives;
`components.json` configures the shadcn CLI for adding further primitives.
Feature-specific types, constants, utilities and components belong next to their
owning feature; promote them to shared code when multiple features need them.
Unavailable navigation actions are disabled until their features are in scope.

## AI workflow

The repository includes project-specific Copilot configuration:

- `.github/copilot-instructions.md`: shared development rules.
- `.github/instructions/frontend.instructions.md`: frontend-specific conventions.
- `.github/skills/frontend-architecture/SKILL.md`: reusable architecture,
  localization and server-state guidance.
- `.github/skills/market-data/SKILL.md`: live-data and watchlist integration guidance.
- `.github/skills/code-review/SKILL.md`: a repeatable, evidence-led review checklist.
- `.github/prompts/implement-feature.prompt.md`: a repeatable feature workflow.
- `.github/agents/feature-review.agent.md`: a focused review agent.

Changes are intended to be implemented, verified and reviewed in small commits.
