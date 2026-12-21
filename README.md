# Afaq Markets

A React and TypeScript market dashboard being built in small, reviewable steps.
The current app includes a responsive shell, English and Arabic with
RTL, sign-in and a market screen connected to the capital-market backend.

## Run locally

Requirements: npm and Node.js 22.22.2+ (22.x), 24.15+ (24.x), or 26+.

1. In this repository, run:

   ```bash
   npm install
   cp .env.example .env.local
   npm run dev
   ```

   login: email:john.doe@example.com password: Password123!

2. Open the URL printed by Vite and sign in with an account on the deployed
   [demo backend](https://capital-market-be.fly.dev). Requests connect directly to
   that HTTPS server, and live feeds connect to its WSS endpoint. DevTools shows
   the deployed backend hostname rather than localhost.

For optional proxy-based development, set `VITE_BASE_URL=/api` and
`VITE_API_PROXY_TARGET=http://127.0.0.1:8080` in
`.env.local`, start the backend using its README, and restart Vite.

Run `npm test` for focused tests,
`npm run lint` to check the code and `npm run build` to type-check and create a
production build.
Use `npm run format` to apply Prettier and `npm run format:check` to verify formatting.

## Market dashboard

- The Saudi heatmap uses all 50 stocks in the backend's curated demo catalog. Prices
  are illustrative demo data, not live market prices.
- The overview shows an illustrative Saudi index chart and a US SPY ETF history
  chart from Alpaca IEX. Movers are calculated only from the displayed stock list,
  not the full market.
- The US heatmap resolves a curated 25-stock universe and combines backend snapshots with
  authenticated streaming updates. A price is marked live only after a fresh
  streaming observation in an open session; disconnected, stale and closed-session
  prices are labeled separately. Alpaca's IEX feed covers one US exchange, not the
  consolidated market.
- US data is available to all authenticated users, including users without an app
  subscription. It still requires backend-configured Alpaca credentials and the
  provider's IEX permission. The UI shows an error when the service is unavailable; it does not
  invent fallback prices. Search filters the displayed heatmap; the redundant stock
  table has been removed. The expand control opens an accessible full-viewport
  heatmap with keyboard focus containment, Escape dismissal and focus restoration.
- Stock links open a details layout with company information, a price
  header, market snapshot, history, recent trades and news. Saudi quotes and company
  profiles use the authenticated backend Sahmk proxy; delayed observations are
  explicitly labeled and never described as live. Saudi history and trades remain
  separately labeled illustrative data. US prices,
  history and trades use Alpaca IEX; company fundamentals use FMP when the backend
  has it configured. Partial or unavailable data is indicated in the UI.
- Snapshots do not wait for the separate trading-clock request. When a current
  session classification is unavailable, the price is not mislabeled as live.
- Both the market and stock charts offer area and line views. Candlesticks are
  available only when the response contains complete, valid OHLC prices; they
  are never generated from closing prices.
- Market news and article details use the backend's illustrative demo articles.
  The news is not a live news feed. HTTPS article images are displayed when supplied;
  demo articles without photos use category-based Unsplash images,
  labeled as illustrative. The funds tab includes its separate `MF` news feed, and
  fund article details link back to the funds tab.
- Market breadth, gainers, losers, volume/value rankings, equal-size heatmap tiles,
  sector performance and featured-stock sparklines cover the displayed universe,
  not every stock on either exchange. Sector changes are equal-weight averages of
  classified displayed stocks, not exchange sector indices. Missing metrics are
  explicitly unavailable, never zero-filled.
- Sector performance is shown only in Saudi. The international market chart fills
  the analysis row and does not request company fundamentals for sector classification.
  Mutual-fund history appears above the fund overview.
- On desktop, the Saudi chart and sector panel share the same height; the sector list
  scrolls within the available space. On smaller screens they stack at natural heights.
  The navigation menu toggle appears only on mobile/tablet layouts, not beside the
  desktop navigation.
- The navigation bar's sector marquee remains visible across authenticated
  pages. It uses the curated Saudi demo sectors and shares the Saudi quote cache
  rather than opening another live subscription. It pauses on hover/focus, supports
  a pause control, respects reduced motion and mirrors its motion for RTL.
- Saudi and international stock-price bars reuse the navigation's shared auto-marquee.
  Their scrolling speed stays consistent as the content changes. Hover, keyboard
  focus and a labeled pause control stop movement; reduced-motion users get a
  manually scrollable bar without animation. Duplicate content is hidden from
  assistive technology and keyboard navigation.
- Scrollbar tracks are hidden throughout the UI without disabling page, panel,
  touch or keyboard scrolling. Anchors and programmatic scrolling are smooth,
  except when the user requests reduced motion. Wheel/touch gestures remain native.
- Enabled clickable controls use a pointer cursor; disabled controls retain their
  unavailable state. Navigation starts at the top immediately, including market
  switches and browser back/forward. In-page hash links retain their normal behavior,
  and chart controls do not reset page scrolling.
- Saudi turnover is illustrative. US traded value is IEX daily volume multiplied
  by its daily VWAP where available, not consolidated exchange turnover.
- Mutual funds provide backend NAV, fund profiles, documents and historical NAV.
  Bots provide backend strategy configurations, charts and activity. Both are
  browse-only illustrative demo data; the screen does not place trades, start bots,
  or accept fund subscriptions. Document links are disabled when not provided.
- Charts provide area/line and actual-OHLC candle views, price/time axes, and
  pointer, touch and keyboard price/time inspection. English digits are retained
  in Arabic; dates use the Gregorian calendar.

## Watchlist

- The side rail opens a docked watchlist on desktop and a bottom sheet
  on mobile/tablet. It supports Arabic/RTL, keyboard access, Escape dismissal and
  focus restoration. Other rail actions remain unavailable.
- Add stocks through the searchable Saudi/international catalogs or the bookmark
  on stock details. Opening a saved stock shows its existing entry rather than
  adding a duplicate. The watchlist also has a full-page route.
- Add, remove and reorder use the authenticated remote `/v1/watchlists` API.
  Changes update the session-scoped React Query cache and revalidate server data.
  Successful additions/removals show dismissible, automatically expiring toasts.
- Reorder by dragging, keyboard arrows on a handle, or the touch-friendly move
  buttons; Done persists the order and Cancel discards the draft. The UI limits
  the list to 30 stocks and preserves entries when a request fails.
- Saudi watchlist quotes retain their actual source label (the demo backend
  currently returns illustrative quotes). US quotes require saved instrument
  identity and use the existing Alpaca IEX integration, never demo US prices.
  US additions use the gateway's watchlist-specific `watchlistIdentity` capability,
  falling back to `savedItemIdentity` only when that flag is absent. A supported
  backend must persist and return the selected canonical instrument identity.
  Older servers that report no support remain explicitly blocked; update or restart
  the backend to enable the new contract. Legacy US entries without identity explain
  how to remove and re-add the stock to enable prices.
- Watchlist rows separate company information from price, volume and source details
  so long names remain readable in narrow panels. Dates, labels and controls support
  English and Arabic/RTL.
- Password fields have accessible show/hide controls with English/Arabic labels.
  Stock-details trades use their natural height; news appears below in a full-width,
  responsive horizontal grid rather than a tall side column.

## Server-state caching

React Query caches REST responses by market, instrument, period and language as
appropriate. The cache is scoped to the current authentication session and is
discarded on sign-out, expiry or a new sign-in; access-token refresh retains it.
Freshness varies by source: US snapshots are fresh for 5 seconds, Saudi prices
for 30 seconds, history and news for 1 minute, and instrument and US company
information and Saudi quote/profile details for 5 minutes. US snapshots also refresh every 30 seconds while
observed. Stale data is revalidated on relevant events such as navigation,
reconnection or an explicit retry; window focus does not trigger a refresh.
Stale times are not automatic polling intervals.

Cacheable REST reads finish into the current session's cache when a page unmounts,
so React StrictMode startup does not cancel and restart the same read. StrictMode
remains enabled. Sign-out, terminal authentication expiry and a new sign-in abort
the old session's authenticated requests; explicit stream cancellations still work.

FMP HTTP 429 responses are shown as provider rate-limit errors, not empty company
data. Fundamentals requests share a cooldown across US symbols, respecting
`Retry-After` seconds or HTTP dates. When the deployed server does not expose that
header through CORS, the client uses 60 seconds. Retry is disabled until the
deadline and never runs automatically. Persistent quota exhaustion requires the
backend's FMP account/key/plan to be addressed; client caching cannot restore it.

Streaming is separate from cached snapshots. Previously loaded data may remain
visible when a refresh fails, accompanied by an error and retry action; cached
or disconnected prices are not labeled as live.

## Planned scope

- Full-exchange stock-universe coverage and a licensed Saudi data source.
- Trading and bot controls where supported by the backend.

The existing US market-data gateway supports US equities only. Fund data will be
identified as illustrative where appropriate. Trading and bot controls must use
real backend operations, not simulated client-only actions.

## Configuration

`VITE_BASE_URL` defaults to `https://capital-market-be.fly.dev/api` for direct HTTPS
requests and WSS streams. It may also be a same-origin path such as `/api`, with
the Vite development proxy forwarding REST and WebSocket requests to
`VITE_API_PROXY_TARGET`. Set `VITE_MARKET_DATA_GATEWAY_PATH` if the backend gateway
is mounted somewhere other than `/v1/market-data`. For a production deployment using
a same-origin path, configure a reverse proxy with WebSocket upgrades and TLS.
Direct cross-origin deployments require backend CORS support. Do not commit `.env.local` or provider
credentials. Provider credentials belong on the backend, not in browser code.
Public environment access is centralized in `src/constants/AppEnvironments.ts`.
The optional LogoKit token is intended for public browser image requests. Do not
put a private Sahmk credential in a `VITE_SAHMK_API_KEY` variable.

The deployed backend holds `SAHMK_API_KEY` and `SAHMK_BASE_URL` server-side and
provides authenticated `/v1/sahmk/quote/:symbol` and `/v1/sahmk/company/:symbol`
requests. The supplied test plan provides delayed quotes, has a 10-request/minute
and 100-request/day quota, and denies bulk quotes and historical data. The curated
heatmap, market chart and trade tape therefore remain explicitly illustrative;
they are not silently presented as Sahmk data. Provider authorization and rate-limit
failures remain visible with retry controls instead of invented prices.

The demo keeps access and refresh tokens in browser session storage for the current
tab and refreshes access on authenticated requests. Tokens in browser storage remain
exposed to JavaScript and are not a production authentication design. The existing
backend's logout endpoint does not revoke its stateless tokens, and its demo MFA
endpoints do not enforce real MFA; this app does not present them as security features.

## Structure

- `src/app`: nested application route configuration and session-scoped query provider.
- `src/constants`: public app environments, route patterns/path builders, endpoints and query keys.
- `src/components`: reusable layout and UI.
- `src/features`: market and watchlist feature code.
- `src/locales`: English/Arabic domain dictionaries, typed translation utilities and language state.
- `tests`: all component, service and utility tests, mirroring source ownership.
- `src/style`: all styles, organized by theme, base rules, app layout, shared UI and feature.

Shared `AppButton`, `AppTable` and `EmptyState` components provide consistent
application UI. The button and table use locally generated shadcn/ui primitives;
`components.json` configures the shadcn CLI for adding further primitives.
Feature-specific types, constants, utilities and components belong next to their
owning feature; promote them to shared code when multiple features need them.
The market feature follows this organization:

```text
src/features/market/
  components/
    funds/
    international/
    layout/
    news/
    saudi/
    shared/
    trading-bot/
  constants/
  hooks/
  pages/
  services/
  types/
  utils/
```

Route entries belong in `pages`; composition, tabs and the navigation marquee live
in `components/layout`. Source-specific price presentations live under `saudi` and
`international`, while charts, heatmaps and discovery reuse `components/shared`.
Funds, bots and news own their presentation components; their scoped styles live
in the corresponding modules under `src/style/features/market`. Data
access stays in services/hooks; presentation does not duplicate network logic.
Add route patterns in `src/constants/routes.ts` and register pages in
`src/app/routes.tsx`. Use `routePaths` for parameterized links instead of scattering
URL templates across components.
Unavailable navigation actions are disabled until their features are in scope.
`AppIcon`, `StockAvatar` and `BackLink` share icon, stock-logo and back-navigation
presentation. News requests live in a dedicated news service rather than chart
services. Logos use LogoKit when an optional public `VITE_LOGOKIT_API_KEY` is configured,
otherwise public FMP image URLs; initials remain visible when an image is unavailable.

### Styling

```text
src/style/
  index.css
  theme.css
  base.css
  layout/app-shell.css
  shared/
    components.css
    fullscreen-panel.css
    marquee.css
  features/
    auth/auth.css
    market/
      dashboard.css
      charts.css
      navigation.css
      heatmap.css
      catalog.css
      funds.css
      trading-bots.css
      news.css
      stock-details.css
```

The application imports only `src/style/index.css`. It loads Tailwind, theme/base
rules, layout/shared styles and then feature styles in a predictable order. Add
new CSS to its owning module and register new modules in that entry point rather
than importing styles from individual components. Keep responsive and RTL rules
with their owning module. The shadcn configuration points at the same entry file.

### Localization and tests

Translations follow a language/domain layout:

```text
src/locales/
  en/
    index.ts
    shared.ts
    auth.ts
    stocks.ts
    marketFeed.ts
    heatmap.ts
    news.ts
    watchlist.ts
  ar/
    index.ts
    ...matching domain files
  i18n.ts
  types.ts
  LanguageProvider.tsx
  LanguageContext.ts
```

Add messages to the owning English module and its matching Arabic module, then use
typed dot-separated keys such as `t('stocks.details.company')`. Arabic dictionaries
must match the English shape. `i18n.ts` resolves messages and named placeholders;
the existing React language provider handles updates and document direction without
introducing a second translation engine. Feature constants contain metadata, not
parallel English/Arabic text dictionaries. Both languages retain English digits.

Keep tests under `tests/`, never beside source files. For example, market page tests
belong in `tests/features/market/pages`; use `@/` to import application modules.
Both application source and tests are included in the TypeScript build checks.
Run a focused file with `npm test -- tests/features/market/pages/StockDetailsPage.test.tsx`.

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
