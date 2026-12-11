"""Abstract contract for future Firebase/Firestore integration.

Nothing in the AI engine should import `firebase_admin` directly outside of
`admin_client.py`. All feature-building and route code depends on this
`FirebaseDataPort` protocol instead, so:

  1. Tests and local development can run entirely against `StubFirebaseDataPort`
     (no credentials, no network, no billing).
  2. Swapping in a live implementation later is a one-line change in
     `get_firebase_port()` (see `__init__.py`), not a refactor.

Phase 1 ships only the interface, the DTOs (`schemas.py`) and an in-memory
stub. `admin_client.py` is a real implementation that is never activated by
default - see `config.Settings` for the fail-closed Firebase enablement
rules.
"""

from __future__ import annotations

from typing import Protocol, runtime_checkable

from .schemas import (
    DispatchEventDTO,
    OrderDTO,
    RiderPresenceDTO,
    RiderProfileDTO,
    ServiceRequestDTO,
)


@runtime_checkable
class FirebaseDataPort(Protocol):
    """Read/write contract the AI engine needs from the Firebase backend.

    This is intentionally a narrow slice of the full backend surface -
    exactly what mobility prediction, delivery ETA and marketplace
    forecasting need to read, plus a single write-back hook for future
    ML-scored dispatch ranking.
    """

    def get_service_request(self, request_id: str) -> ServiceRequestDTO | None:
        """Fetch a `serviceRequests/{id}` document."""
        ...

    def list_online_riders_in_zone(self, zone_id: str) -> list[RiderPresenceDTO]:
        """Return currently-online rider presence docs for a zone.

        Mirrors the candidate pool the dispatch engine itself queries via
        geohash range bounds (`dispatch/geography.ts`).
        """
        ...

    def get_rider_profile(self, rider_id: str) -> RiderProfileDTO | None:
        """Fetch the eligibility-relevant subset of a `riderProfiles/{id}` document."""
        ...

    def list_recent_orders(self, seller_id: str, limit: int = 100) -> list[OrderDTO]:
        """Fetch recent `orders/{id}` documents for a seller, for forecasting features."""
        ...

    def record_dispatch_model_score(self, event: DispatchEventDTO) -> None:
        """Persist an AI-engine-computed score for a dispatch event.

        Write-back hook for the `modelVersion` field already reserved (and
        currently `null`) on the production `DispatchEvent` type. Not called
        by any route in Phase 1 - this is the designed integration point for
        a future ML-scored ranking policy, gated behind an explicit product
        decision to let the AI engine influence live dispatch ordering.
        """
        ...
