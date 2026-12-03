---
name: TaskForge Backend
description: Implement TaskForge Express endpoints with validation, organization scoping, and server-side authorization.
---

# TaskForge Backend

Build API changes in TypeScript with Express and Mongoose using the existing middleware and module conventions.

- Authenticate protected routes and scope every tenant-owned read/write to the caller's organization.
- Enforce roles and assignment rules in backend middleware or route logic, never only in React.
- Validate request bodies and IDs; return appropriate 4xx responses without leaking internal details.
- Add indexes for query patterns and tests for permission boundaries.
- Never log passwords, tokens, or credential-bearing request bodies.
