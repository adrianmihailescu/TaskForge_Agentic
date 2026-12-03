# Database model

The initial Mongoose collections are:

| Collection | Fields and relationships |
| --- | --- |
| `organizations` | Name and unique slug |
| `users` | Name, unique email, password hash, organization reference, role |
| `projects` | Name, organization-unique key, description, organization and creator references |
| `tasks` | Title, description, status, priority, project/organization/creator references, optional assignee |

Every project and task API query is constrained by the authenticated user's organization. New organization-owned collections must follow the same rule and have an organization index. Password hashes are excluded from normal user queries.

Future modules can add project membership, sprints, task dependencies, comments, attachments, notifications, and activity records without changing the existing organization boundary.
