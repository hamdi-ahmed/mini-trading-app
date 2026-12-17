---
name: frontend-architecture
description: Build or refactor React features with reusable typed code, localization, and explicit data states.
---

# Frontend architecture

1. Inspect existing feature code, shared UI and backend contracts before adding logic.
2. Organize by feature; put reusable components, hooks, types, constants and utilities
   in the appropriate shared or feature-owned location. Extract only useful reuse.
3. Name components and types in PascalCase and hooks and utilities in camelCase.
   Use shared typed enum-like values for recurring domain choices and destructure
   objects and state where it improves clarity.
4. Call hooks consistently before derived values and event handlers. Keep components
   focused on rendering and interaction, and clean up asynchronous work.
5. Reuse AppButton, AppTable, EmptyState and existing shared primitives rather than
   duplicating UI. Keep layouts accessible, responsive and RTL-friendly.
6. Translate user-facing text and accessible labels in English and Arabic. Use
   the shared locale helper while preserving English digits and Gregorian dates.
7. Use React Query for server-state caching with typed stable keys, session isolation
   and source-appropriate freshness. Surface loading, empty, error, retry and stale
   states, including failed refreshes with cached data.
8. Add focused behavioral tests, run relevant checks and review changes using the
   code-review skill. Preserve accurate source and live-data labels.
9. Centralize endpoint builders and query-key factories, group requests by domain,
   reuse shared icons and back controls, and apply the project Prettier configuration.
10. Keep route patterns/builders separate from nested route registration. Group market
    presentation by layout, source, funds, bots, news and shared UI; keep route entries
    in pages and domain logic in root-level hooks/services/types/constants/utils.
    Keep scoped styles in the matching feature folder under `src/style`, not next
    to components. Use the single style entry point and avoid duplicating global rules.
11. Follow the domain-based locale organization: `src/locales/{en,ar}/<domain>.ts`, language
    indexes, shared types and a centralized translation utility. Keep Arabic shape
    parity, typed nested keys and English digits; do not add feature-local dictionaries.
12. Keep tests in root `tests/` with feature-mirrored paths and `@/` application imports.
    Centralize public environment access; provider secrets stay on the backend.
