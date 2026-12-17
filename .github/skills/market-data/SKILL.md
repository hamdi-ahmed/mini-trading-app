---
name: market-data
description: Integrate or review stock prices, charts, watchlists, and market data sources.
---

# Market data integration

1. Inspect the existing frontend integration and backend contract before changing it.
2. US live data uses the authenticated backend gateway and its ticket-based WebSocket.
   The gateway requires an eligible user and backend provider configuration.
3. Treat Saudi stock and fund data according to its actual source; label snapshots or
   illustrative data and never substitute them for real US live prices.
4. Persist stock watchlists through the authenticated backend. Verify its symbol
   identity rules before supporting additional markets or instrument types.
5. Handle authorization, unavailable feeds, stale data and reconnects explicitly.
   Test subscription cleanup and state changes without exposing provider credentials.
6. Cache authenticated REST queries with React Query and typed, feature-owned keys.
   Scope caches to an authentication session, choose stale times for the data source,
   and show refetch errors even when previously cached data remains visible.
7. Keep live streams separate from cached snapshots. Preserve observation ordering
   and never label cached, disconnected, stale or closed-session observations as live.
8. Reuse shared market and chart-period values, typed contracts, formatting utilities,
   components and hooks. Localize labels and dates in English and Arabic, including RTL.
9. All authenticated users may access the configured IEX feed without an app subscription.
   Keep authentication, provider permission checks and truthful feed/session labels.
10. Do not claim full-exchange coverage from curated symbols. Label demo turnover
    and VWAP-derived IEX value appropriately; do not generate missing prices or candles.
