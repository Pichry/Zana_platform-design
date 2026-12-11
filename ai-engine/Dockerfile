# HariGet AI Engine - container image for future deployment.
#
# Not wired into any CI/CD or hosting target in Phase 1. Building and running
# this image locally does not call any paid/live service: Firebase
# integration defaults to disabled (see .env.example), and no model training
# happens at image build time - models are trained separately and mounted in
# (or baked in by a later deploy pipeline) via MODEL_STORE_DIR.

FROM python:3.13-slim AS builder

WORKDIR /build

RUN apt-get update \
    && apt-get install -y --no-install-recommends build-essential \
    && rm -rf /var/lib/apt/lists/*

COPY pyproject.toml ./
COPY src ./src
RUN pip install --no-cache-dir --prefix=/install .


FROM python:3.13-slim

RUN addgroup --system hariget && adduser --system --ingroup hariget hariget

WORKDIR /app

COPY --from=builder /install /usr/local
COPY src ./src

ENV PYTHONUNBUFFERED=1 \
    PYTHONPATH=/app/src \
    API_HOST=0.0.0.0 \
    API_PORT=8000

USER hariget

EXPOSE 8000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health/live', timeout=3)" || exit 1

CMD ["uvicorn", "hariget_ai.main:app", "--host", "0.0.0.0", "--port", "8000"]
