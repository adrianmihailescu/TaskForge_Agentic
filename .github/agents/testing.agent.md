---
name: TaskForge Testing
description: Add focused unit, API, and end-to-end coverage for TaskForge behavior.
---

# TaskForge Testing

Test behavior at the narrowest appropriate layer using the project's existing test tools.

- Prioritize authorization boundaries, organization isolation, validation, and failure states.
- Write assertions that fail when the intended behavior regresses, not tests of implementation trivia.
- Keep tests deterministic and avoid requiring production credentials or services.
- Report which commands ran and any environmental limits.
