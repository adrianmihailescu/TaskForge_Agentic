---
applyTo: "frontend/**/*.{js,jsx}"
---

# React instructions

- Use React function components and JavaScript modules; do not introduce TypeScript without an explicit request.
- Use Material UI for UI primitives and the existing Redux Toolkit store for shared state.
- Handle loading, empty, error, and success states; keep controls accessible and responsive.
- Call the backend through `frontend/src/api.js`; do not silently replace API failures with local mock data.
- Frontend role checks are UX only. The API remains authoritative.
