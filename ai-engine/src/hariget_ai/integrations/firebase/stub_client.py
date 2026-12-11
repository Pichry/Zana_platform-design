"""In-memory stub implementation of `FirebaseDataPort`.

Used as the default port in development and in all automated tests, so
nothing in the AI engine ever requires live Firebase credentials to run.
Seed data can be injected via the constructor for test scenarios.
"""

from __future__ import annotations

from .schemas import (
    DispatchEventDTO,
    OrderDTO,
    RiderPresenceDTO,
    RiderProfileDTO,
    ServiceRequestDTO,
)


class StubFirebaseDataPort:
    """Implements `FirebaseDataPort` entirely in memory. No network calls."""

    def __init__(
        self,
        service_requests: dict[str, ServiceRequestDTO] | None = None,
        rider_presence: dict[str, RiderPresenceDTO] | None = None,
        rider_profiles: dict[str, RiderProfileDTO] | None = None,
        orders: list[OrderDTO] | None = None,
    ) -> None:
        self._service_requests = dict(service_requests or {})
        self._rider_presence = dict(rider_presence or {})
        self._rider_profiles = dict(rider_profiles or {})
        self._orders = list(orders or [])
        self.recorded_scores: list[DispatchEventDTO] = []

    def get_service_request(self, request_id: str) -> ServiceRequestDTO | None:
        return self._service_requests.get(request_id)

    def list_online_riders_in_zone(self, zone_id: str) -> list[RiderPresenceDTO]:
        profile_by_rider = self._rider_profiles
        return [
            presence
            for presence in self._rider_presence.values()
            if presence.availability.value == "online"
            and zone_id in profile_by_rider.get(presence.rider_id, RiderProfileDTO(
                rider_id=presence.rider_id, approval="pending", authorized_zone_ids=[]
            )).authorized_zone_ids
        ]

    def get_rider_profile(self, rider_id: str) -> RiderProfileDTO | None:
        return self._rider_profiles.get(rider_id)

    def list_recent_orders(self, seller_id: str, limit: int = 100) -> list[OrderDTO]:
        matching = [order for order in self._orders if order.seller_id == seller_id]
        matching.sort(key=lambda order: order.created_at, reverse=True)
        return matching[:limit]

    def record_dispatch_model_score(self, event: DispatchEventDTO) -> None:
        self.recorded_scores.append(event)
