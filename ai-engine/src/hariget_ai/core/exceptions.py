"""Domain-level exceptions.

Routes raise these instead of generic exceptions so the global exception
handler (see `core/error_handlers.py`) can map them to consistent, structured
HTTP error responses without leaking internals (stack traces, file paths) to
API clients.
"""

from __future__ import annotations


class HariGetAIError(Exception):
    """Base class for all expected, handled application errors."""

    status_code: int = 500
    error_code: str = "internal_error"

    def __init__(self, message: str, *, details: dict | None = None) -> None:
        super().__init__(message)
        self.message = message
        self.details = details or {}


class ModelNotReadyError(HariGetAIError):
    """Raised when inference is requested for a model that has no trained artifact."""

    status_code = 503
    error_code = "model_not_ready"


class InvalidFeatureInputError(HariGetAIError):
    """Raised when request payload fails domain-level feature validation."""

    status_code = 422
    error_code = "invalid_feature_input"


class FirebaseIntegrationDisabledError(HariGetAIError):
    """Raised when a Firebase-backed operation is attempted while integration is disabled."""

    status_code = 503
    error_code = "firebase_integration_disabled"


class DatasetNotFoundError(HariGetAIError):
    """Raised when a referenced dataset version cannot be located in the registry."""

    status_code = 404
    error_code = "dataset_not_found"


class FeatureNotImplementedError(HariGetAIError):
    """Raised by Phase 1 architecture-only modules (seller voice, food recognition).

    Maps to HTTP 501 so clients can distinguish "this endpoint exists but has
    no working model yet" from a generic server error.
    """

    status_code = 501
    error_code = "feature_not_implemented"
