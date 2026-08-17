# C-MAP backend

FastAPI service for authentication, users, substation markers, bulk marker
replacement, and data exports. PostgreSQL schema changes use Alembic.

## Run with Docker

From the repository root:

```bash
cp backend/.env.example backend/.env
docker compose up --build
```

Compose starts PostgreSQL, applies schema migrations, then starts the API on
`http://localhost:8000`.

## Test

```bash
cd backend
uv sync --frozen
uv run pytest
```
