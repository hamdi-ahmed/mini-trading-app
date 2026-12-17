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
- Call hooks before derived values and handlers, and destructure objects and state
  when it improves readability; do not force destructuring where it obscures intent.
- Keep components and types in PascalCase and hooks, variables, functions and utilities
  in camelCase. Place feature-specific constants, types, hooks and utilities with
  their feature. Extract shared code when it removes meaningful duplication.
- Use shared typed enum-like values for recurring domain choices and avoid duplicated
  literals. Keep TypeScript compatible with the project's erasable-syntax setting.
- Provide clear English and Arabic translations for user-visible states, labels and
  accessible names. Format dates and numbers for the selected locale.
- Use React Query for reusable server state with stable typed keys and session isolation.
  Choose freshness for each source and expose failed refreshes alongside cached data.
