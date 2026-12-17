---
name: Frontend conventions
description: React and TypeScript conventions for the trading frontend
applyTo: 'src/**/*.{ts,tsx,css}'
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
  accessible names. Preserve English digits and Gregorian dates in both languages;
  use the shared locale helper rather than raw locale strings.
- Use React Query for reusable server state with stable typed keys and session isolation.
  Choose freshness for each source and expose failed refreshes alongside cached data.
- Keep API paths in `src/constants/endpoints.ts` and query keys in
  `src/constants/queriesKeys.ts`. Group domain requests in dedicated services.
- Reuse `AppIcon`, `StockAvatar` and `BackLink` for consistent iconography and navigation.
- Run Prettier with the project configuration; verify `npm run format:check`.
- Keep route patterns/path builders in `src/constants/routes.ts` and route registration
  in `src/app/routes.tsx`; use builders for parameterized navigation.
- Market route entries belong in `features/market/pages`. Group presentation under
  `components/{layout,saudi,international,funds,trading-bot,news,shared}` and keep
  feature hooks, services, constants, types and utilities at the feature root.
- Match reference layouts using existing data contracts and shared UI. Label
  illustrative article images and never imply browse-only controls execute trades.
- Keep translations in matching `src/locales/en` and `src/locales/ar` domain modules,
  aggregated by each language's index. Use typed dot-separated keys from the shared
  translation utility; do not add flat or feature-local language dictionaries.
- Put all tests under root `tests/`, mirroring feature ownership, and use `@/` imports
  for application modules. Keep tests included in TypeScript validation.
- Read public environment settings through `src/constants/AppEnvironments.ts`.
  Private market-provider keys belong only on the remote backend, never in `VITE_` variables.
- Keep all CSS under `src/style`, grouped into theme, base, layout, shared UI and
  feature modules. Import styles through `src/style/index.css` in the application
  entry only; keep responsive and RTL rules with their owning stylesheet.
