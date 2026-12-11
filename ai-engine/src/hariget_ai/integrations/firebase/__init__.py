"""Firebase integration factory.

`get_firebase_port()` is the single place that decides which
`FirebaseDataPort` implementation the rest of the app receives. By default -
and in every test - it returns the in-memory `StubFirebaseDataPort`.
"""

from __future__ import annotations

from functools import lru_cache

from ...config import Settings, get_settings
from .interface import FirebaseDataPort
from .stub_client import StubFirebaseDataPort

__all__ = ["FirebaseDataPort", "StubFirebaseDataPort", "get_firebase_port"]


def get_firebase_port(settings: Settings | None = None) -> FirebaseDataPort:
    """Return the active `FirebaseDataPort` for the given (or process-wide) settings.

    Not cached when `settings` is explicitly passed (e.g. from tests), since
    `Settings` instances are not guaranteed hashable. The common, no-argument
    call path is cached via `_cached_default_port`.
    """

    if settings is None:
        return _cached_default_port()
    return _build_port(settings)


@lru_cache
def _cached_default_port() -> FirebaseDataPort:
    return _build_port(get_settings())


def _build_port(settings: Settings) -> FirebaseDataPort:
    if not settings.firebase_enabled:
        return StubFirebaseDataPort()

    from .admin_client import AdminFirebaseDataPort

    assert settings.firebase_project_id and settings.firebase_credentials_path
    return AdminFirebaseDataPort(
        project_id=settings.firebase_project_id,
        credentials_path=settings.firebase_credentials_path,
    )
