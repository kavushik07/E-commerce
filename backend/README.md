# Paint Shop API

## Run locally

1. Copy environment:
   ```bash
   cp .env.example .env
   ```
2. Install dependencies (with uv):
   ```bash
   uv sync
   ```
3. Create schema with Alembic:
   ```bash
   uv run alembic upgrade head
   ```
4. Insert dummy data:
   ```bash
   uv run python scripts/seed_data.py
   ```
5. Start API:
   ```bash
   uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

Swagger docs: http://localhost:8000/docs
ReDoc: http://localhost:8000/redoc

## DB helper scripts

- Bootstrap schema + seed:
  ```bash
  ./scripts/bootstrap_db.sh
  ```
- Reset DB (drop schema, recreate, seed):
  ```bash
  ./scripts/reset_db.sh
  ```

## Demo user

- Email: `demo@chromora.com`
- Password: `Demo@1234`
