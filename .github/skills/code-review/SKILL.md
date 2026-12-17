---
name: code-review
description: Review changes for correctness, regressions, accessibility, and trading data integrity.
---

# Code review

1. Read the change and its surrounding code, then check the relevant requirements.
2. Prioritize reproducible correctness issues, broken flows, accessibility and RTL
   regressions, unsafe secrets, and inaccurate market-data or watchlist behavior.
3. Check error, loading, empty and stale states, asynchronous cleanup, and test coverage
   for the behavior changed. Verify findings rather than reporting speculation.
4. Report actionable findings with file locations and consequences, ordered by severity.
   Clearly say when no findings were identified and note any validation gaps.
