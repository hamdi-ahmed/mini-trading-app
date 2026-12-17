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
   locale-aware formatting for numbers and dates.
7. Use React Query for server-state caching with typed stable keys, session isolation
   and source-appropriate freshness. Surface loading, empty, error, retry and stale
   states, including failed refreshes with cached data.
8. Add focused behavioral tests, run relevant checks and review changes using the
   code-review skill. Preserve accurate source and live-data labels.
