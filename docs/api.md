# Initial API

Base URL: `http://localhost:5000/api`. Protected routes require `Authorization: Bearer <token>`.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/health` | Public | API health |
| `POST` | `/auth/register` | Public, rate-limited | Create an organization admin and organization |
| `POST` | `/auth/login` | Public, rate-limited | Exchange email/password for a JWT |
| `GET` | `/projects` | Authenticated | List projects in the current organization |
| `POST` | `/projects` | Organization admin, project manager | Create a project |
| `GET` | `/users` | Organization admin, project manager | List organization users for task assignment |
| `GET` | `/tasks` | Authenticated | List tasks in the current organization; optional `projectId` filter |
| `POST` | `/tasks` | Organization admin, project manager, developer, tester, reporter | Create a task |
| `PATCH` | `/tasks/:id` | Role- and assignment-checked | Update task fields, project, or assignee |

### Role behavior in this milestone

- Organization admins and project managers can create projects and manage tasks.
- Developers can update tasks assigned to them.
- Testers can move tasks in `Testing` to `Done` or return them to `In Progress`.
- Reporters can update task title/description.
- Viewers are read-only.

These are starter rules and should be expanded with project membership and an explicit permission registry before introducing more organization roles or sensitive modules.

Task creation and status transition rules are documented in [task-workflow.md](task-workflow.md).
