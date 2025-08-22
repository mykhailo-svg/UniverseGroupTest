# Full-stack GitHub CRM — Ready-to-run archive

This archive contains a minimal fullstack project (backend in TypeScript/Express + TypeORM, frontend React) and Docker Compose to run Postgres.

## Quick start

1. Copy `backend/.env.example` to `backend/.env` and edit if needed.
2. From the project root:

```bash
make up
```

or

```bash
docker-compose up --build
```

3. Frontend: http://localhost:4173
4. Backend API: http://localhost:4000

Notes:

- Add a GitHub personal access token to `backend/.env` as `GITHUB_TOKEN` to increase API limits.
