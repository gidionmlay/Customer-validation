# My Steward Financial Discovery Survey — Backend API

FastAPI ingestion service and Google Sheets integration adapter for the My Steward Financial Discovery Survey (`v2.0.0`).

## Local Setup

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env
uvicorn app.main:app --reload --port 8000
```

By default `SHEETS_MODE=fake` runs with an in-memory repository so you can develop and test without Google credentials.

## Worksheet Initialization & Reconciliation

```bash
# Idempotently create missing V2 worksheets and verify headers
python -m app.scripts.initialize_sheets

# Check for partial writes, orphaned rows, or duplicates
python -m app.scripts.reconcile_sheets
```

## Verification

```bash
pytest
ruff check .
ruff format --check .
mypy app
```
