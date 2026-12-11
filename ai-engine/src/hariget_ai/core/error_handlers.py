"""Global exception handling.

Converts both expected domain errors (`HariGetAIError` subclasses) and
unexpected ones into a single, consistent JSON error shape, and makes sure
unexpected errors are logged server-side with a stack trace while never
leaking that stack trace to the client.
"""

from __future__ import annotations

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from ..logging_config import get_logger
from .exceptions import HariGetAIError

logger = get_logger(__name__)


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(HariGetAIError)
    async def handle_domain_error(request: Request, exc: HariGetAIError) -> JSONResponse:
        logger.warning(
            "handled domain error",
            extra={
                "path": request.url.path,
                "error_code": exc.error_code,
                "request_id": getattr(request.state, "request_id", None),
            },
        )
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "error_code": exc.error_code,
                "message": exc.message,
                "details": exc.details,
            },
        )

    @app.exception_handler(RequestValidationError)
    async def handle_validation_error(
        request: Request, exc: RequestValidationError
    ) -> JSONResponse:
        return JSONResponse(
            status_code=422,
            content={
                "error_code": "validation_error",
                "message": "Request payload failed validation.",
                "details": {"errors": exc.errors()},
            },
        )

    @app.exception_handler(Exception)
    async def handle_unexpected_error(request: Request, exc: Exception) -> JSONResponse:
        logger.error(
            "unhandled exception",
            exc_info=exc,
            extra={
                "path": request.url.path,
                "request_id": getattr(request.state, "request_id", None),
            },
        )
        return JSONResponse(
            status_code=500,
            content={
                "error_code": "internal_error",
                "message": "An unexpected error occurred.",
                "details": {},
            },
        )
