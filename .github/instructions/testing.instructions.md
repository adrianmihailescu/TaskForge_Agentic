---
applyTo: "**/*.{test,spec}.{ts,tsx}"
---

# Testing instructions

- Follow the existing Node test runner and add targeted regression cases for new behavior.
- Cover allowed and denied roles, organization boundaries, invalid input, and error handling where applicable.
- Avoid assertions on private implementation details and avoid live external services.
- Include the exact validation command and report failures accurately.
