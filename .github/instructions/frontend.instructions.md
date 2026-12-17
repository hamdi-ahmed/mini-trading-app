---
name: Frontend conventions
description: React and TypeScript conventions for the trading frontend
applyTo: "src/**/*.{ts,tsx,css}"
---

# Frontend conventions

- Keep components focused on rendering and interaction; put data access and reusable
  state near the feature that owns them.
- Use explicit types for external data and validate responses at integration boundaries.
- Reuse existing shared components and semantic theme tokens before adding new ones.
- Use `AppButton` for buttons, `AppTable` for tabular data, and `EmptyState` for
  empty views; extend the shared components instead of recreating them in features.
  The shadcn primitives live in `src/components/ui`.
- Use accessible labels, keyboard interaction and responsive layouts. Preserve RTL
  behavior where supported by the adapted UI.
- Display source and connection status accurately for prices, charts and heatmaps.
- Keep loading, empty, error and success states distinguishable and actionable.
- Preserve hook ordering and clean up subscriptions, timers and requests.
