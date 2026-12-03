---
applyTo: "backend/**/*.ts"
---

# Backend instructions

- Use TypeScript, Express middleware, and focused route modules consistent with the existing API.
- Protect non-public routes with authentication, then enforce role and object-level access.
- Scope organization-owned queries and writes to the authenticated organization.
- Validate body/query/route parameters and return explicit 4xx errors for invalid or forbidden requests.
- Keep secrets in environment variables and do not expose password hashes or token material.
