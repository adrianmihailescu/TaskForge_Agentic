---
applyTo: "backend/src/models/**/*.js,backend/src/modules/**/*.js"
---

# MongoDB instructions

- Model relationships with Mongoose references and explicit schema validation.
- Add indexes for unique business identifiers and frequent organization-scoped filters.
- Include organization scope in every tenant-owned database query.
- Keep sensitive fields such as password hashes excluded from default projections.
- Document data lifecycle and migration behavior when a schema change affects existing records.
