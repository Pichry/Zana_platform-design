# HariGet AI Engine - Architecture (Phase 1)

This document describes the Python AI microservice added alongside the
existing HariGet / Motari Wawe Firebase backend and React frontend. It does
not replace, modify, or depend on any existing TypeScript Cloud Function at
runtime - it is a standalone service with its own process, dependencies and
deployment lifecycle.

## Why a separate service

The existing backend (`functions/src/*`) is a Node/TypeScript Firebase
Functions codebase with no Python runtime and no ML dependencies. Embedding
CatBoost/scikit-learn style ML directly into Cloud Functions would mean
either shelling out to Python from Node (fragile, slow cold starts) or
reimplementing model inference in TypeScript (no CatBoost/sklearn
equivalent). A dedicated FastAPI service, called over HTTP, is the
conventional and lowest-risk way to add ML capability without touching the
working dispatch/payments/marketplace code.

## Grounding in the existing system

Before writing any code, the existing (uncommitted, in-progress) backend was
audited directly - not assumed. Key findings that shaped this design:

- **Dispatch (`functions/src/dispatch/*`)** already ranks rider candidates by
  Haversine distance -> accuracy -> recency (`policy.ts`, policy version
  `"distance-v1"`), using `geofire-common` geohash range queries
  (`geography.ts`) over `riderPresence.geohash`. It is a deterministic
  rules-based ranking, not an ML-scored one.
- **`DispatchEvent` already reserves a `modelVersion: null` field**
  (`dispatch/schema.ts`) - the original authors anticipated a future
  ML-scored ranking policy but never built it. This is the designed
  integration point `integrations/firebase/schemas.py::DispatchEventDTO` and
  `interface.py::record_dispatch_model_score` mirror. **Nothing in this
  phase writes to that field** - wiring an ML score into live dispatch
  ranking is a deliberate Phase 2+ product decision, not a side effect of
  adding this service.
- **Rider presence** (`mobility/presence.ts`) throttles updates to one per 15
  seconds and rejects samples older than 120s or with >100m accuracy -
  `core/geo.py`'s Haversine implementation mirrors `policy.ts`'s distance
  math so a future ETA feature computes distance the same way dispatch does.
- **Marketplace orders** (`src/marketplace/types.ts`) use a narrower lifecycle
  (`awaiting_seller_confirmation -> ... -> completed/rejected/cancelled/expired`)
  with no rider/delivery leg yet - `OrderStatus` in
  `integrations/firebase/schemas.py` mirrors this exactly.
- **Notifications (FCM)** are wired only for dispatch, not marketplace orders
  - this service does not send notifications in Phase 1.
- **No ML/geo library beyond `geofire-common`** exists in the Node codebase,
  and **no test framework** is configured in `functions/package.json` (tests
  are hand-rolled Node scripts against the Firebase Emulator Suite). This
  service's pytest suite is a parallel, independent convention - it does not
  need to match the JS test harness, since the two run in different
  languages and CI stages.

See `PHASE_01_AI_FOUNDATION_REPORT.md` (repo root) for the full audit.

## Project layout

```
ai-engine/
  src/hariget_ai/
    config.py              # pydantic-settings; fails fast on bad config
    logging_config.py       # structured JSON logs + PII redaction
    main.py                  # FastAPI app factory / ASGI entrypoint
    core/
      exceptions.py          # typed domain errors -> consistent HTTP responses
      error_handlers.py
      middleware.py           # request-id correlation + access logging
      geo.py                  # Haversine distance (mirrors dispatch/policy.ts)
      ml_utils.py             # shared regression metrics / train-test split
    integrations/firebase/
      schemas.py              # read-only DTOs mirroring real Firestore docs
      interface.py             # FirebaseDataPort protocol (the contract)
      stub_client.py            # in-memory implementation (default, used in tests)
      admin_client.py            # real firebase-admin implementation (gated, optional)
    registry/
      model_registry.py       # dataset/model versioning conventions
    data_synthetic/
      generators.py            # SYNTHETIC data only, clearly labeled
    models/
      mobility_prediction/     # CatBoost regressor - rider supply per zone/hour
      delivery_eta/             # CatBoost regressor - trip-leg ETA minutes
      marketplace_forecasting/  # CatBoost regressor - per-category demand
      seller_voice_assistant/   # interface-only stub (see Known limitations)
      food_recognition/         # interface-only stub (see Known limitations)
    api/
      routes/                  # one FastAPI router per domain + health
      schemas/                 # request/response Pydantic models
  tests/                       # pytest suite (see PHASE_01_AI_FOUNDATION_REPORT.md for results)
  data/                        # raw/processed datasets (gitignored, see below)
  models_store/                # trained model artifacts (gitignored, see below)
  Dockerfile, .dockerignore
```

## Configuration

All configuration is centralized in `config.Settings` (pydantic-settings),
sourced from environment variables or a local `.env` (never committed - see
`.env.example` for the full list of variables and safe defaults).
Misconfiguration fails at startup, not mid-request:

- Enabling Firebase (`FIREBASE_ENABLED=true`) without both
  `FIREBASE_PROJECT_ID` and an existing `FIREBASE_CREDENTIALS_PATH` file
  raises a validation error immediately. There is no silent fallback to
  Application Default Credentials.
- A credentials path that looks like inline JSON (starts with `{`) is
  rejected - credentials must be a file path, never inline secret material.

## Firebase integration interfaces

`integrations/firebase/interface.py` defines `FirebaseDataPort`, a narrow
read (+ one write-back) contract. Every route depends on this protocol, not
on `firebase_admin` directly:

- `StubFirebaseDataPort` (in-memory) is the default and the only
  implementation exercised by the test suite. No network, no credentials, no
  cost.
- `AdminFirebaseDataPort` is a real Firestore-backed implementation. It is
  never imported unless Firebase integration is enabled and the optional
  `firebase` extra (`pip install .[firebase]`) is installed - the base
  install never pulls in `firebase-admin`. It has not been exercised against
  a live Firebase project in Phase 1 (see Known limitations).

## Dataset / model versioning conventions

`registry.model_registry.ModelRegistry` is the only code allowed to
construct `models_store/...` paths. Convention:

```
models_store/<domain>/<version>/model.cbm
models_store/<domain>/<version>/metadata.json
```

`<version>` is `YYYY.MM.DD-N` (production date + same-day sequence number) -
sorts correctly lexicographically, needs no external database, and makes
"was this trained today" visible at a glance. `metadata.json` records
feature names, hyperparameters, evaluation metrics, framework version, and
an explicit `is_synthetic_data` flag plus a human-readable description of
the training data's provenance. The same convention (`data/raw/<domain>/<version>/`,
`data/processed/<domain>/<version>/`) is reserved for real datasets once they
exist; both `data/` and `models_store/` are gitignored by default (see
Security below) - only `.gitkeep`/`README.md` placeholders are tracked.

## The three trainable models

Mobility prediction, delivery ETA, and marketplace forecasting all use
CatBoost regressors on tabular features, trained and evaluated against
**synthetic data only** (`data_synthetic/generators.py`) - there is no real
HariGet rider-presence, trip, or order history available to this project yet.
Each domain's `train.py` is independently runnable
(`python -m hariget_ai.models.<domain>.train`) and is exercised end-to-end
(train -> evaluate -> save -> load -> predict) by the automated test suite.
See `PHASE_01_AI_FOUNDATION_REPORT.md` for the actual metrics produced by
the last test run - they describe pipeline correctness on fabricated data,
not real-world accuracy, and must not be presented as such.

## Known limitations

- **Seller voice assistance** and **food recognition** are architecture-only
  in Phase 1: request/response schemas, FastAPI routes (multipart upload),
  and a service class exist, but every call raises `FeatureNotImplementedError`
  (HTTP 501). Both would require dependencies outside the Phase 1 approved
  stack (speech-to-text / computer-vision libraries) that were not approved
  for this phase.
- **No real training data exists** for any of the three trainable models.
  Metrics in `PHASE_01_AI_FOUNDATION_REPORT.md` are pipeline-validation
  metrics on synthetic data, not predictive-accuracy claims.
- **`AdminFirebaseDataPort` is untested against a live project.** It is
  code-complete but gated off by default and has not been run against real
  Firebase credentials - enabling it in any environment requires explicit
  approval and a real credentials file, neither of which exist here.
- **Models are reloaded from disk on every prediction request** (no
  in-process cache) - acceptable for Phase 1 correctness and test
  simplicity, but worth revisiting once latency is profiled under load.
- **No rate limiting or authentication** is implemented on the API itself;
  `MAX_REQUEST_BODY_BYTES` is a config placeholder, not yet enforced. This
  service is not intended to be exposed directly to the public internet
  without a gateway in front of it.

## Local installation

See `README.md` for step-by-step setup and run instructions.
