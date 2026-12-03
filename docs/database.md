# Database model

The initial Mongoose collections are:

| Collection | Fields and relationships |
| --- | --- |
| `organizations` | Name and unique slug |
| `users` | Name, unique email, password hash, organization reference, role |
| `projects` | Name, organization-unique key, description, task-sequence counter, organization and creator references |
| `tasks` | Per-project sequence and organization-unique task number, title, description, status, priority, project/organization/creator references, optional assignee |

Every project and task API query is constrained by the authenticated user's organization. New organization-owned collections must follow the same rule and have an organization index. Password hashes are excluded from normal user queries.

Future modules can add project membership, sprints, task dependencies, comments, attachments, notifications, and activity records without changing the existing organization boundary.

Task numbers use the first three alphanumeric characters from the project name, uppercased, followed by the sequential number within that project and an uppercase title slug (for example, `WEB-1-BUILD-RESPONSIVE-PROJECT-OVERVIEW`). Both the sequence and formatted number are stored on each task. The project keeps an atomic counter; moving a task to another project assigns it the next sequence there. Duplicate formatted numbers receive a numeric suffix.

For existing databases, stop the API and backfill task numbers and per-project counters once with:

```sh
npm run migrate:task-numbers --workspace backend
```

## Local sample data

From the repository root, run:

```sh
npm run seed
```

This connects using `MONGODB_URI` from `backend/.env` and creates or updates a repeatable demo workspace (`taskforge-demo`) with six users, three projects, and fourteen sample tasks distributed across all workflow columns. Re-running the command updates these demo records rather than adding duplicates, and backfills sequential task numbers and project counters for any existing tasks in the demo projects. Other organizations and records are not modified.

The demo accounts all use the same local-only password: `TaskForgeDemo123!`. Sign in with any of:

| Role | Email |
| --- | --- |
| Organization admin | `admin@taskforge.local` |
| Project manager | `manager@taskforge.local` |
| Developer | `developer@taskforge.local` |
| Tester | `tester@taskforge.local` |
| Reporter | `reporter@taskforge.local` |
| Viewer | `viewer@taskforge.local` |

Set `DEMO_PASSWORD` in the environment to use a different password (12–72 characters). The seed command refuses to run when `NODE_ENV=production`; these demo credentials must never be used for a deployed environment.
