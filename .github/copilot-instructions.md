# Project instructions

- Keep changes focused, typed, testable and consistent with existing project patterns.
- Organize code around features; share UI and utilities only when multiple features need them.
- Preserve accessible, responsive and keyboard-friendly behavior.
- Handle loading, empty, error and stale states explicitly; never hide failed requests.
- Use the backend as the source of truth for watchlists. Do not imply that illustrative
  data is live or that browse-only bots can be operated.
- Keep secrets and personal configuration out of the repository and browser bundle.
  Never copy real `.env` files into commits.
- Run the smallest relevant tests, lint and build checks for each change. Document
  setup and behavioral decisions when they change.
- Work in small, independently reviewable commits and pause for review between steps.
- Follow the `frontend-architecture`, `market-data` and `code-review` skills when
  their respective tasks apply, along with the frontend-specific instructions.
