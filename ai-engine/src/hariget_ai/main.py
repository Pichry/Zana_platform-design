"""FastAPI application factory and ASGI entrypoint.

Run locally with:

    uvicorn hariget_ai.main:app --reload --port 8000
"""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from . import __version__
from .api.routes import (
    delivery_eta,
    food_recognition,
    health,
    marketplace_forecast,
    mobility,
    seller_voice,
)
from .config import get_settings
from .core.error_handlers import register_error_handlers
from .core.middleware import RequestIdMiddleware
from .logging_config import configure_logging, get_logger

logger = get_logger(__name__)


def create_app() -> FastAPI:
    settings = get_settings()
    configure_logging(level=settings.log_level.value)

    app = FastAPI(
        title="HariGet AI Engine",
        description=(
            "Intelligent mobility, delivery and marketplace AI engine for HariGet. "
            "Phase 1: foundation - see PHASE_01_AI_FOUNDATION_REPORT.md for current "
            "scope and known limitations."
        ),
        version=__version__,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.allowed_origins_list,
        allow_credentials=True,
        allow_methods=["GET", "POST"],
        allow_headers=["*"],
    )
    app.add_middleware(RequestIdMiddleware)

    register_error_handlers(app)

    app.include_router(health.router)
    app.include_router(mobility.router)
    app.include_router(delivery_eta.router)
    app.include_router(marketplace_forecast.router)
    app.include_router(seller_voice.router)
    app.include_router(food_recognition.router)

    logger.info(
        "hariget_ai starting",
        extra={"app_env": settings.app_env.value, "firebase_enabled": settings.firebase_enabled},
    )

    return app


app = create_app()
