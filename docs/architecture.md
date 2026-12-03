# Architecture

TaskForge is a TypeScript monorepo with a Vite/React single-page application and an Express REST API backed by MongoDB through Mongoose. Frontend JSX is authored in `.tsx`; backend source is compiled from `.ts` to Node.js ESM in `backend/dist`.

```text
Browser (React + Material UI + Redux Toolkit)
    │ JSON over HTTP; JWT bearer token
    ▼
Express API ── authentication and role middleware
    │ Mongoose
    ▼
MongoDB
```

The first milestone includes account registration/login, organizations, projects, and tasks. User accounts belong to one organization; projects and tasks are scoped to that organization on the server. Agent behavior and coding conventions are documented under `.github/`.

## Extend safely

- Keep authorization checks in API routes/middleware; UI visibility is not an access control.
- Add indexes and organization scoping when introducing organization-owned models.
- Keep secrets in environment variables and add safe defaults to `.env.example`, never credentials.
- Add focused backend authorization and validation tests for every new permission-sensitive route.
