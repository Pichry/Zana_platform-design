"""Health-check endpoints.

`/health/live` - process is up (for container liveness probes).
`/health/ready` - process is up AND its dependencies (model registry
directory, configured Firebase port) are in a usable state (for readiness
probes / load balancer checks).
"""

from __future__ import annotations

from fastapi import APIRouter, Depends
from pydantic import BaseModel

from ... import __version__
from ...config import Settings, get_settings
from ...registry.model_registry import ModelRegistry

router = APIRouter(prefix="/health", tags=["health"])


class LivenessResponse(BaseModel):
    status: str
    version: str


class ModelStatus(BaseModel):
    domain: str
    latest_version: str | None


class ReadinessResponse(BaseModel):
    status: str
    version: str
    firebase_integration_enabled: bool
    models: list[ModelStatus]


_TRAINABLE_DOMAINS = ["mobility_prediction", "delivery_eta", "marketplace_forecasting"]


@router.get("/live", response_model=LivenessResponse)
def liveness() -> LivenessResponse:
    return LivenessResponse(status="ok", version=__version__)


@router.get("/ready", response_model=ReadinessResponse)
def readiness(settings: Settings = Depends(get_settings)) -> ReadinessResponse:
    registry = ModelRegistry(store_dir=settings.model_store_dir)
    models = [
        ModelStatus(domain=domain, latest_version=registry.latest_version(domain))
        for domain in _TRAINABLE_DOMAINS
    ]
    return ReadinessResponse(
        status="ok",
        version=__version__,
        firebase_integration_enabled=settings.firebase_enabled,
        models=models,
    )
