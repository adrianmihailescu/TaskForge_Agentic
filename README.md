# TaskForge

TaskForge is a TypeScript project and task management starter built with React, Express, and MongoDB. AI-assisted development guidance lives in `.github/agents`, `.github/instructions`, and `.github/prompts`.

## Requirements

- Node.js 20.19+ or 22.12+
- Docker Desktop (or a local MongoDB instance)

## Run locally

1. Copy `backend/.env.example` to `backend/.env` and set a unique `JWT_SECRET` (at least 32 characters). Keep your existing local `.env` file; it is not tracked by Git.
2. Start MongoDB with `docker compose up -d mongodb`, or provide your own `MONGODB_URI`.
3. Install dependencies and start both apps:

   ```sh
   npm install
   npm run dev
   ```

4. Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The API is available at `http://localhost:5000/api`.

To run either app separately, use `npm run dev --workspace frontend` or `npm run dev --workspace backend`.

To load the documented local demo organization, run `npm run seed` after MongoDB is available. See [docs/database.md](docs/database.md) for sample accounts and password details.

## Included in this starter

- Account registration and login with bcrypt-hashed passwords and JWT sessions.
- Organization creation during registration and organization-scoped project/task APIs.
- Backend role checks for organization admins, project managers, developers, testers, reporters, and viewers.
- React dashboard with project creation and a task board for viewing, creating, and updating tasks.
- Markdown agent definitions, repository instructions, and reusable prompts for VS Code / GitHub Copilot.
- TypeScript source and strict type-checking for both frontend and backend.

The current milestone intentionally focuses on authentication, projects, and tasks. Sprints, comments, attachments, notifications, reporting, and Socket.IO are not implemented yet.

## Checks

```sh
npm run typecheck
npm run build
npm test
```

`npm test` runs the backend authorization tests. API requests other than registration and login require a bearer token. See [docs/api.md](docs/api.md) and [docs/database.md](docs/database.md) for the initial API and data model.

* tasks and projects
![alt text](docs/images/image.png)
![alt text](docs/images/image1.png)

* workflow
![alt text](docs/images/image2.png)

* admin panel
![alt text](docs/images/image3.png)