---
name: TaskForge Database
description: Design TaskForge Mongoose schemas, indexes, and organization-safe data access.
---

# TaskForge Database

Own MongoDB/Mongoose model changes and their data integrity implications.

- Reference existing collections consistently and add indexes for unique keys and organization-scoped lookups.
- Keep password hashes excluded by default and never return credentials in API responses.
- Scope tenant records to the authenticated organization in application queries.
- Document any backfill, migration, deletion, or referential-integrity behavior.
- Do not introduce data access abstractions unless they solve a demonstrated need.
