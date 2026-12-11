# Phase 1: AI Foundation and Development Environment - HariGet AI

**Date:** 2026-12-11
**Scope:** Add a dedicated Python AI engine (`ai-engine/`) alongside the existing HariGet / Motari Wawe Firebase backend and React frontend. No existing functionality was modified.
**Branch:** `worktree-phase1-ai-foundation` (isolated worktree off `phase-1/backend-foundation`)

---

## 1. Executive summary

Phase 1 delivers a standalone, production-oriented Python AI microservice
(`ai-engine/`) for HariGet AI, built on FastAPI + CatBoost + Pandas/NumPy +
scikit-learn + Pydantic + Pytest, as specified. It does not modify, call, or
depend on any existing TypeScript Cloud Function, Firestore rule, or React
component - it is additive only.

Three domains (**mobility prediction**, **live delivery ETA**, **marketplace
forecasting**) have real, working CatBoost training pipelines that were
**actually executed** against **synthetic data** (no real HariGet production
data exists for any of these domains yet - see Section 2 and Section 7).
Two domains (**seller voice assistance**, **food recognition**) are
architecture-only in this phase: routes, request/response schemas, and
service classes exist and are tested, but each explicitly raises HTTP 501
because the required speech-to-text / computer-vision dependencies are
outside the Phase 1 approved stack.

**31 automated tests were executed and all 31 passed** (90% statement
coverage), including end-to-end training-pipeline tests that actually train,
evaluate, save, reload, and run inference with CatBoost models. Full output
is in Section 8.

No production billing, paid services, or live AI dispatch were introduced.
Firebase integration exists only as a typed interface and an in-memory stub;
the real `firebase-admin`-backed client is code-complete but has never been
run against a live project and is disabled by default.

**This report does not recommend proceeding to Phase 2 automatically** - see
Section 11.

---

## 2. Existing system audit

### 2.1 A critical environment finding, disclosed up front

This session began in a git worktree created from committed history
(`git worktree add` off a merge-base with `origin/main`). An initial
automated audit run **inside that worktree** found essentially no
dispatch/rider/order backend and nearly concluded the repository was a
greenfield grocery-list prototype.

That conclusion was wrong, and the error was caught before any design
decisions were made on it: the **original working checkout** (outside the
worktree) has substantial **uncommitted** changes - `git status` at the start
of this session showed `functions/src/payments/*`, `src/marketplace/*`, and
several `audit/*` reports as modified/untracked. A worktree created from git
history does not include uncommitted changes in another checkout, so the
first audit pass was silently working against a stale, pre-feature snapshot.

The audit was re-run reading directly from the original checkout's absolute
path (filesystem reads only, no git operations against another worktree),
which surfaced the real, mature dispatch/mobility/payments backend described
below. All architecture decisions in this report and in `ai-engine/ARCHITECTURE.md`
are grounded in that corrected audit, not the initial one.

**Action for the team:** the uncommitted changes in the original checkout
(dispatch engine, mobility presence, payments service, marketplace screens,
several audit reports) are real, substantial, in-progress work that is not
yet committed to the `phase-1/backend-foundation` branch. This phase did not
commit, stage, or modify any of it - it was read-only input to this audit.
Recommend committing that work (or confirming it's intentionally still
staged locally) independently of this phase.

### 2.2 Dispatch events (`functions/src/dispatch/*`)

- Collections: `serviceRequests`, `dispatchOffers`, `dispatchEvents`,
  `riderDispatchLocks`, `riderPresence`, `riderProfiles`, `operatingZones`,
  `dispatchControls/global`, `notificationOutbox`, `dispatchPushTokens`.
- `ServiceRequest` (`dispatch/schema.ts`): `serviceType` (`ride|mpahira|parcel`),
  `zoneId`, `pickup`/`destination` as Firestore `GeoPoint`, `status` enum
  (`SEARCHING|OFFERED|ASSIGNED|PICKED_UP|IN_PROGRESS|COMPLETED|CANCELLED|NO_RIDERS_AVAILABLE`),
  `offeredRiderIds[]`, `assignedRiderId`, timestamps, optimistic-concurrency `revision`.
- **Matching is a deterministic, rules-based ranking** (`dispatch/engine.ts`,
  `policy.ts`), not ML-scored: candidates are found via geohash range query,
  filtered by eligibility, then sorted by **distance -> accuracy -> recency ->
  id** and offered one at a time with a 10-minute TTL per offer. The live
  policy is versioned as `"distance-v1"`.
- **`DispatchEvent` already reserves a `modelVersion: null` field**
  (`dispatch/schema.ts`) - evidence the original authors anticipated an
  ML-scored ranking policy but never implemented one. This is the exact
  integration point this phase's `delivery_eta`/`mobility_prediction`
  models are designed to eventually feed - **nothing in this phase writes
  to that field or influences live dispatch.**
- Geography (`dispatch/geography.ts`): `geofire-common` geohash range
  bounds + true Haversine distance to the zone's farthest boundary vertex;
  falls back to a zone-membership scan if the geohash index isn't ready.
  Zone containment uses manual ray-casting point-in-polygon.

### 2.3 Rider eligibility logic (`functions/src/dispatch/presence.ts`, `engine.ts`)

A rider is eligible for an offer when: not already locked (no active
offer/assignment), `availability === "online"`, position/accuracy/timestamp
present and fresh, `accuracyMeters` in `(0, 100]`, sample age under
`LOCATION_MAX_AGE_MS` (120s), `approval === "approved"`, `approvedServices`
includes the requested service, and `authorizedZoneIds` includes the
request's zone.

### 2.4 Location tracking (`functions/src/mobility/*`)

`riderPresence/{riderId}`: `availability`, `position` (GeoPoint), `geohash`,
`accuracyMeters`, `sampledAt`, `receivedAt`, `updatedAt`. Updates are
throttled to one per 15 seconds; samples older than 120s or more than 10s in
the future are rejected (clock-skew/replay guard). There is **no
speed/teleport-jump check** between consecutive points today - noted as an
existing gap, not something this phase changes.

### 2.5 Order workflows

- **Dispatch** (ride/mpahira/parcel): see 2.2 above.
- **Marketplace** (`src/marketplace/types.ts`, `functions/src/marketplace/publicListings.ts`):
  separate, narrower lifecycle - `OrderStatus`:
  `awaiting_seller_confirmation -> confirmed -> preparing -> ready_for_pickup
  -> completed | rejected | cancelled | expired`. A code comment in the
  existing codebase explicitly notes there is no rider/delivery leg for
  marketplace orders yet. Payments (Flutterwave, `functions/src/payments/*`)
  track `PaymentStatus`: `pending|processing|paid|failed|expired|refund_pending|refunded`.

### 2.6 Notification infrastructure

FCM is real and fully wired for **dispatch only** (`dispatch/jobs.ts`,
`src/dispatch/push.ts`, `src/dispatch/nativePush.ts`) via a Firestore-as-queue
outbox (`notificationOutbox`) dispatched through Cloud Tasks with a cron
repair sweep. **No FCM/push code exists for marketplace order status
changes.** This phase's AI engine does not send notifications.

### 2.7 Environment/secrets conventions already in use

Backend secrets use Firebase Functions v2 `defineSecret` (`PEXELS_API_KEY`,
`FLUTTERWAVE_SECRET_KEY`, `FLUTTERWAVE_WEBHOOK_SECRET`), not `functions.config()`.
Frontend uses Vite `VITE_*` env vars. No ML/AI dependency exists anywhere in
the existing Node codebase; the only geo dependency is `geofire-common`.
`functions/package.json` has no `test` script - the existing JS tests are
hand-rolled scripts against the Firebase Emulator Suite, run via
`firebase emulators:exec`. This phase's Python pytest suite is an
independent, parallel convention and does not need to match that harness.

---

## 3. Architecture decisions

| Decision | Rationale |
|---|---|
| Standalone FastAPI service under `ai-engine/`, not embedded in Cloud Functions | No Python runtime in `functions/`; avoids fragile cross-language shelling or reimplementing CatBoost in TypeScript. |
| `src/`-layout Python package (`hariget_ai`) | Standard, installable, test-isolated layout; avoids import-path ambiguity. |
| All config through one `pydantic-settings` `Settings` object, fail-closed | Misconfiguration (e.g. enabling Firebase without credentials) is caught at startup, not mid-request. |
| `FirebaseDataPort` protocol + `StubFirebaseDataPort` default + gated `AdminFirebaseDataPort` | Lets every route and test run with zero Firebase credentials, zero network calls, zero cost, while leaving a real implementation ready (but inert) for later. |
| DTOs in `integrations/firebase/schemas.py` mirror real Firestore shapes (`ServiceRequestDTO`, `DispatchEventDTO.model_version`, `OrderStatus`, etc.) | Grounds the "future Firebase integration" requirement in the actual audited schema rather than an invented one; the `model_version` field is the real, already-reserved hook. |
| Only mobility prediction, delivery ETA, and marketplace forecasting get CatBoost models in Phase 1 | These are naturally tabular problems matching the approved stack (CatBoost/pandas/sklearn). Seller voice and food recognition need speech/vision dependencies outside the approved stack. |
| Seller voice assistance and food recognition shipped as typed, tested, HTTP-501 stubs rather than omitted | Satisfies "create separate modules for all five domains" while being honest that no working model exists - avoids both silent omission and a fabricated model. |
| `YYYY.MM.DD-N` model/dataset versioning under `models_store/<domain>/<version>/` + `data/<raw\|processed>/<domain>/<version>/` | Sorts correctly without an external database; `ModelRegistry` is the only code allowed to construct these paths. |
| Structured JSON logging with a `PIIRedactionFilter` | Turns "don't log PII" from a per-call-site discipline into an enforced, testable property of the logging pipeline. |
| `core/geo.py` Haversine matches `dispatch/policy.ts`'s distance math | A future ETA feature computing "distance" should agree with what dispatch already computes, not introduce a second notion of distance. |

---

## 4. Files created and modified

**No existing file was modified.** Everything below is new, under `ai-engine/`
(repo root) plus this report and `PHASE_01_AI_FOUNDATION_REPORT.md` itself.

- 52 Python source files under `ai-engine/src/hariget_ai/` (~2,066 lines)
- 11 Python test files under `ai-engine/tests/` (~439 lines, 31 tests)
- Packaging/config: `pyproject.toml`, `.env.example`, `.gitignore`, `.dockerignore`, `Dockerfile`
- Docs: `README.md`, `ARCHITECTURE.md`, `data/README.md`, `models_store/README.md`
- Placeholders: `data/raw/.gitkeep`, `data/processed/.gitkeep`, `models_store/.gitkeep`

Key module map:

```
src/hariget_ai/
  config.py, logging_config.py, main.py
  core/            exceptions.py, error_handlers.py, middleware.py, geo.py, ml_utils.py
  integrations/firebase/   schemas.py, interface.py, stub_client.py, admin_client.py
  registry/        model_registry.py
  data_synthetic/  generators.py
  models/          mobility_prediction/  delivery_eta/  marketplace_forecasting/
                    seller_voice_assistant/  food_recognition/
  api/             routes/*.py, schemas/*.py
tests/             11 files, 31 tests
```

---

## 5. Dependencies

Installed and verified in a Python 3.13 virtual environment (`ai-engine/.venv`):

| Package | Version installed | Constraint in `pyproject.toml` |
|---|---|---|
| fastapi | 0.167.0 | `>=0.115,<1.0` |
| uvicorn[standard] | 0.56.0 | `>=0.32,<1.0` |
| pydantic | 2.14.4 | `>=2.9,<3.0` |
| pydantic-settings | 2.16.4 | `>=2.6,<3.0` |
| pandas | 2.3.3 | `>=2.2,<3.0` |
| numpy | 2.0.2 | `>=1.26,<2.1` |
| scikit-learn | 1.5.2 | `>=1.5,<1.6` |
| catboost | 1.2.10 | `>=1.2.5,<1.3` |
| python-multipart | (installed via extras) | `>=0.0.12,<0.1` |
| joblib | (installed) | `>=1.4,<2.0` |
| pytest / pytest-cov | 8.4.2 / 5.0.0 | `>=8.3,<9.0` / `>=5.0,<6.0` |
| httpx | 0.29.0 | `>=0.27,<1.0` |
| ruff | 0.17.7 | `>=0.7,<1.0` |
| firebase-admin | not installed (optional `[firebase]` extra) | `>=6.5,<7.0` |

**Python version note:** the sandbox only has Python 3.13/3.14 system
interpreters. CatBoost 1.2.10 ships wheels for both, but `numpy`/`scikit-learn`
pins used here are validated against 3.13; `pyproject.toml` caps
`requires-python` at `<3.14` until that combination is explicitly tested.

**Environment setup note:** the sandbox's Python 3.13 lacked `ensurepip`
(`python3.13-venv` apt package not installed, and `sudo` was not available
non-interactively). The virtual environment was created with
`venv --without-pip` and pip was bootstrapped via the official
`get-pip.py` script downloaded directly from `bootstrap.pypa.io`. This is a
one-time local environment quirk of this sandbox, not a project requirement;
a normal dev machine with `python3.13-venv` installed does not need this
workaround (see `README.md` for the standard path).

---

## 6. Security implementation

- **Fail-closed Firebase config**: `Settings` raises a validation error at
  startup if `FIREBASE_ENABLED=true` without both a project id and an
  *existing* credentials file - no silent fallback to ambient Application
  Default Credentials. A credentials path that looks like inline JSON
  (starts with `{`) is explicitly rejected.
- **`firebase-admin` is an optional extra**, not a base dependency - it is
  only imported (lazily) inside `admin_client.py`, which is itself only
  constructed when Firebase is explicitly enabled.
- **Structured JSON logging with automatic PII/secret redaction**
  (`logging_config.PIIRedactionFilter`): any log `extra=` field whose key
  contains `email`, `phone`, `password`, `token`, `secret`, `lat`/`lon`,
  `address`, `card_number`, etc. (case-insensitive, recursively through
  nested dicts/lists) is replaced with `***REDACTED***` before serialization.
  Verified by 3 dedicated tests (`test_logging_redaction.py`).
- **`.gitignore` excludes**: any real `.env` (only `.env.example` is
  tracked), the entire contents of `data/raw/` and `data/processed/` except
  `.gitkeep`/`README.md`, the entire contents of `models_store/` except the
  same, CatBoost's `catboost_info/` training-log scratch directory,
  virtualenvs, caches, and coverage artifacts. Verified by a `git add --dry-run`
  pass that confirmed only source, tests, docs, and placeholder files would
  be staged - no trained model binaries, datasets, or the virtualenv.
- **CatBoost `allow_writing_files=False`** is set in all three training
  functions, so training does not write scratch snapshot/log files to disk
  as a side effect (defense in depth beyond the `.gitignore` entry).
- **Global exception handling** (`core/error_handlers.py`) ensures unexpected
  exceptions are logged server-side with a stack trace but never leak that
  stack trace (or any internal detail) to an API client - clients only ever
  see `{error_code, message, details}`.
- **No secrets, API keys, or credentials were created, requested, or
  committed** anywhere in this phase. `.env.example` contains variable names
  and safe placeholder defaults only.

---

## 7. Tests executed and actual results

Command: `pytest -v` (also re-run as `pytest --cov=hariget_ai --cov-report=term-missing`), from `ai-engine/`, Python 3.13.14, in the `.venv` described in Section 5.

```
collected 31 items

tests/test_config.py ..... (5 passed)
tests/test_firebase_stub.py .. (2 passed)
tests/test_geo.py ... (3 passed)
tests/test_health_routes.py ... (3 passed)
tests/test_logging_redaction.py ... (3 passed)
tests/test_model_registry.py ... (3 passed)
tests/test_prediction_routes.py ...... (6 passed)
tests/test_stub_routes.py .. (2 passed)
tests/test_training_pipelines.py .... (4 passed)

31 passed, 1 warning in 2.25-2.95s
```

The one warning is a `StarletteDeprecationWarning` about `httpx`/`TestClient`
pairing (cosmetic, does not affect behavior).

**Coverage: 90% overall** (867 statements, 88 missed). Full module breakdown
available by re-running `pytest --cov=hariget_ai --cov-report=term-missing`.
The only module at 0% coverage is `admin_client.py` (51 statements) - **by
design**: it is the real Firestore-backed implementation, intentionally not
exercised against a live project in this phase (see Section 9).

**Actual synthetic-data training metrics** (from manually running each
`train.py` entrypoint, seed-reproducible, CatBoost 200 iterations, depth 6):

| Domain | MAE | RMSE | R² |
|---|---|---|---|
| mobility_prediction | 1.655 | 2.100 | 0.911 |
| delivery_eta | 1.306 | 1.657 | 0.982 |
| marketplace_forecasting | 1.629 | 2.038 | 0.931 |

**These metrics describe pipeline correctness on fabricated, seeded
synthetic data (`data_synthetic/generators.py`) - they are not, and must not
be presented as, real-world predictive accuracy.** No real HariGet
rider-presence, trip, or order data was used or is currently available to
this project. The high R² values are expected and intentional: the synthetic
generators encode a known, learnable functional relationship specifically so
CatBoost can recover it, which is what a pipeline-validation test is for.

The end-to-end pipeline tests in `test_training_pipelines.py` independently
re-run each `train()` function (with smaller `n_rows` for speed) inside the
test suite itself and assert on: metric keys present, non-negative MAE,
registry version bookkeeping, successful model reload from disk, and a
functioning predict() call - so "tests passed" here specifically means the
full train -> evaluate -> save -> load -> predict loop ran successfully, not
just that imports succeeded.

---

## 8. Known limitations

1. **No real training data.** All three trainable models are trained only on
   synthetic data. There is no committed real dataset, no data pipeline from
   Firestore into this service, and no claim of real-world accuracy.
2. **Seller voice assistance and food recognition have no working model.**
   Both are architecture-only: routes, schemas, and a service class exist and
   are tested to correctly return HTTP 501; actual speech-to-text / computer
   vision implementation is out of scope for the Phase 1 approved
   dependency stack.
3. **`AdminFirebaseDataPort` is untested against a live Firebase project.**
   It is code-complete (mirrors the real Firestore schema found in the
   audit) but has never been run with real credentials, is gated off by
   `FIREBASE_ENABLED=false` by default, and requires the optional
   `firebase-admin` extra to even import.
4. **No ML score is wired into live dispatch ranking.** The `modelVersion`
   write-back hook (`record_dispatch_model_score`) exists in the interface
   and stub but is not called by any route - using it to influence real
   rider ranking is an explicit Phase 2+ product decision, not something
   this phase enables by default.
5. **Models are reloaded from disk on every prediction request** (no
   in-process cache) - a deliberate simplicity/testability tradeoff for
   Phase 1, worth revisiting once request-latency is profiled under load.
6. **No authentication, authorization, or rate limiting on the API itself.**
   `MAX_REQUEST_BODY_BYTES` exists as a config value but is not yet enforced.
   This service should sit behind a gateway/auth layer before being exposed
   beyond local development.
7. **Python 3.14 is not yet supported** by this service's pinned dependency
   versions, even though it's the sandbox's default `python3` - 3.13 (or
   3.11/3.12) must be used explicitly.
8. **The uncommitted real backend changes described in Section 2.1** (dispatch
   engine, mobility presence, payments, marketplace screens) still need to
   be committed by the team; this phase did not touch or commit them.

---

## 9. Remaining risks

- **Audit accuracy depends on an uncommitted codebase state.** Because the
  dispatch/mobility/payments backend exists only as uncommitted changes in
  the original checkout, if that work is further modified or lost before
  being committed, the schema this phase's `integrations/firebase/schemas.py`
  mirrors could drift from what eventually ships. Recommend committing that
  backend work and re-diffing this phase's DTOs against it afterward.
- **Synthetic-data metrics could be mistaken for real accuracy** if this
  report or `metadata.json` sidecars are read out of context. Mitigated by
  explicit `is_synthetic_data` flags and descriptive text baked into every
  trained artifact's metadata, but human communication discipline (e.g. in a
  future pitch deck or stakeholder update) still matters.
- **`AdminFirebaseDataPort` field-name assumptions are unverified against
  live data.** It was written to match the TypeScript schema as read from
  source, not validated against an actual Firestore document. The first real
  integration attempt should include a schema-conformance smoke test.
- **No CI pipeline wires this test suite into the existing repo's CI/CD**
  (none was found for this project in the existing repo either - see
  Section 2.7). Running `pytest` is currently a manual/local step.

---

## 10. Dependencies/approvals explicitly NOT exercised in this phase

Per the task constraints, confirmed not done:

- No production billing or paid service was enabled or configured.
- No live AI-scored dispatch was wired into the real dispatch engine.
- No model was claimed to be trained on real data - all three trainable
  models are explicitly and repeatedly marked `is_synthetic_data=True` in
  both code and this report.
- No existing file in `functions/`, `src/`, `firestore.rules`, or any other
  pre-existing path was modified.

---

## 11. Phase 2 readiness assessment

**Not recommended to proceed automatically - per instructions, this phase
stops here for review.**

What would need to be true before Phase 2 (real data integration, live
model training, or any dispatch-facing ML scoring) could start responsibly:

1. The uncommitted dispatch/mobility/payments backend (Section 2.1) is
   committed, so the schemas this phase mirrors are based on a stable
   reference rather than a moving uncommitted target.
2. A decision and approval on **where real training data would come from**
   (a Firestore export pipeline? direct admin SDK reads? a BigQuery export?)
   and under what privacy/retention policy, consistent with Section 9's "no
   private datasets committed" constraint.
3. An explicit product decision on **whether/how an ML-scored ranking should
   ever influence live dispatch** via the already-reserved `modelVersion`
   field - this is a dispatch-behavior change with real user-facing impact
   and should not be a side effect of adding a prediction service.
4. If seller voice assistance or food recognition are prioritized, an
   explicit approval to add speech-to-text / computer-vision dependencies
   beyond the Phase 1 approved stack.
5. A decision on authentication/rate-limiting in front of this service
   before any real deployment, and on whether `AdminFirebaseDataPort` should
   be exercised against a real (likely staging) Firebase project for the
   first time.

This phase's codebase, tests, and documentation are in a state where any of
the above can be picked up independently - but none of them should be
assumed as implicitly approved by this report.
