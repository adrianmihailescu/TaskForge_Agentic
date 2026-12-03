---
applyTo: "backend/src/models/**/*.ts,backend/src/modules/**/*.ts"
---

# MongoDB instructions

- Model relationships with typed Mongoose references and explicit schema validation.
- Add indexes for unique business identifiers and frequent organization-scoped filters.
- Include organization scope in every tenant-owned database query.
- Keep sensitive fields such as password hashes excluded from default projections.
- Document data lifecycle and migration behavior when a schema change affects existing records.
