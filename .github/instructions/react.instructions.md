---
applyTo: "frontend/**/*.{ts,tsx}"
---

# React instructions

- Use React function components and TypeScript modules with explicit props and API data types.
- Use Material UI for UI primitives and the existing Redux Toolkit store for shared state.
- Handle loading, empty, error, and success states; keep controls accessible and responsive.
- Call the backend through `frontend/src/api.ts`; do not silently replace API failures with local mock data.
- Frontend role checks are UX only. The API remains authoritative.
