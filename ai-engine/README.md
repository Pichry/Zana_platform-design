# HariGet AI Engine

Python AI microservice for HariGet (mobility, delivery, marketplace). Lives
alongside, and is fully independent from, the existing Firebase/React
platform in the parent repository - see `../AGENTS.md` for that project and
`ARCHITECTURE.md` in this directory for how the two relate.

**Phase 1 status:** foundation only. Three domains (mobility prediction,
delivery ETA, marketplace forecasting) have real, testable CatBoost training
pipelines running on **synthetic data** (no real HariGet data was available).
Two domains (seller voice assistance, food recognition) are interface-only
stubs. See `PHASE_01_AI_FOUNDATION_REPORT.md` (repo root) for full details,
actual test results, and known limitations.

## Requirements

- Python 3.11, 3.12, or 3.13 (tested with 3.13; CatBoost/NumPy/scikit-learn
  pins in `pyproject.toml` do not yet support 3.14)
- On Debian/Ubuntu/Kali, the matching `python3.X-venv` package if you don't
  already have a working `venv` module for your interpreter

## Local setup

```bash
cd ai-engine

# 1. Create and activate a virtual environment
python3.13 -m venv .venv
source .venv/bin/activate

# 2. Install the package with dev dependencies (tests, lint, httpx for TestClient)
pip install -e ".[dev]"

# 3. Copy the env template and adjust if needed (defaults are safe - Firebase
#    integration stays disabled until you explicitly configure it)
cp .env.example .env

# 4. Run the test suite
pytest

# 5. Train the three CatBoost models on synthetic data (writes to ./models_store)
python -m hariget_ai.models.mobility_prediction.train
python -m hariget_ai.models.delivery_eta.train
python -m hariget_ai.models.marketplace_forecasting.train

# 6. Run the API locally
uvicorn hariget_ai.main:app --reload --port 8000
```

Then check:

- `GET http://localhost:8000/health/live`
- `GET http://localhost:8000/health/ready` (reports which models are trained)
- `POST http://localhost:8000/v1/delivery-eta/predict` with a JSON body like
  `{"distance_km": 4.2, "hour": 18, "service_type": "ride", "zone_id": "zone-1"}`
  (returns HTTP 503 `model_not_ready` until step 5 has run)

Interactive API docs are available at `http://localhost:8000/docs` once the
server is running.

## Running tests

```bash
pytest -v                 # full suite
pytest --cov=hariget_ai   # with coverage (requires pytest-cov, in [dev])
ruff check src tests      # lint
```

## Docker

```bash
docker build -t hariget-ai-engine .
docker run --rm -p 8000:8000 --env-file .env hariget-ai-engine
```

The image does not call any paid or live service on its own - Firebase
integration defaults to disabled (see `.env.example`), and no training
happens at build or container-start time.

## Project layout and design rationale

See `ARCHITECTURE.md`.

## Secrets and data handling

- Never commit a real `.env` file, Firebase service-account JSON, or any
  file under `data/raw/` or `data/processed/` other than `.gitkeep`/`README.md`
  placeholders - all are gitignored by default (see `.gitignore`).
- Logs are structured JSON with automatic redaction of fields that look like
  PII or secrets (email, phone, tokens, lat/lon, etc.) - see
  `logging_config.PIIRedactionFilter`.
- `config.Settings` refuses to start with `FIREBASE_ENABLED=true` unless a
  real credentials file exists on disk; it never falls back to ambient
  Application Default Credentials.
