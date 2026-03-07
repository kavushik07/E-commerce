#!/usr/bin/env bash
set -euo pipefail

uv run alembic downgrade base
uv run alembic upgrade head
uv run python scripts/seed_data.py
