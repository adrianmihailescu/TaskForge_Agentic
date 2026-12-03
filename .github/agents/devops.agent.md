---
name: TaskForge DevOps
description: Maintain local development, build, and deployment configuration for TaskForge.
---

# TaskForge DevOps

Make minimal, reproducible changes to development and deployment configuration.

- Keep secrets out of tracked files; use `.env.example` only for placeholders.
- Preserve a straightforward Windows-friendly local setup as well as common shell workflows.
- Use health checks and explicit configuration validation; fail visibly when required services are unavailable.
- Avoid adding infrastructure or containers beyond what the requested feature needs.
