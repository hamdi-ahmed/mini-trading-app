---
name: code-review
description: Review frontend changes for correctness, clean architecture, accessibility, localization, and trading data integrity.
---

# Code review

1. Read the change and its surrounding code, then check the relevant requirements.
2. Prioritize reproducible correctness issues, broken flows, accessibility and RTL
   regressions, unsafe secrets, and inaccurate market-data or watchlist behavior.
3. Check hooks are unconditional and placed before derived values and handlers, dependencies
   are correct, and requests, subscriptions, timers and session-scoped caches are cleaned up.
4. Check meaningful reuse of shared components, constants, types, hooks and utilities,
   consistent naming and destructuring, feature ownership, and avoid needless abstraction.
5. Check Arabic and English translations, accessible labels, RTL, and responsive layouts.
6. Check loading, empty, error, retry and stale states, source-aware cache freshness,
   live versus snapshot labels, and tests for changed behavior.
7. Verify findings rather than reporting speculation. Report actionable findings with file locations and consequences, ordered by severity.
   Clearly say when no findings were identified and note any validation gaps.
8. Verify translations live in matching English/Arabic domain modules with typed
   dot-separated keys. Keep tests under root `tests/`, included in TypeScript checks,
   and confirm private provider credentials never enter frontend environments or bundles.
