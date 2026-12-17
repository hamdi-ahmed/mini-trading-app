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
