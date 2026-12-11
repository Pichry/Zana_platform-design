"""Real Firestore-backed implementation of `FirebaseDataPort`.

NOT activated by default and NOT exercised by the automated test suite
against a live project. `firebase-admin` is an optional dependency (install
with `pip install .[firebase]`) and is imported lazily inside `__init__` so
the base install never requires it.

This class is only ever instantiated by `get_firebase_port()` when
`Settings.firebase_enabled` is `True`, which itself requires a project id and
an existing credentials file (see `config.Settings._validate_firebase_config`).
That fail-closed chain is intentional: enabling live Firebase access, and any
resulting read/write cost against a real project, is an explicit, visible
configuration decision - not a default or a silent fallback.
"""

from __future__ import annotations

from datetime import UTC, datetime

from ...core.exceptions import FirebaseIntegrationDisabledError
from .schemas import (
    DispatchEventDTO,
    GeoPointDTO,
    OrderDTO,
    OrderStatus,
    PaymentStatus,
    RiderAvailability,
    RiderPresenceDTO,
    RiderProfileDTO,
    ServiceRequestDTO,
    ServiceRequestStatus,
    ServiceType,
)


class AdminFirebaseDataPort:
    """Firestore-backed port. Requires the `firebase` extra and valid credentials."""

    def __init__(self, project_id: str, credentials_path: str) -> None:
        try:
            import firebase_admin
            from firebase_admin import credentials, firestore
        except ImportError as exc:  # pragma: no cover - exercised only when extra missing
            raise FirebaseIntegrationDisabledError(
                "firebase-admin is not installed. Install the optional 'firebase' extra "
                "(`pip install .[firebase]`) to enable live Firestore integration."
            ) from exc

        if not firebase_admin._apps:
            cred = credentials.Certificate(credentials_path)
            firebase_admin.initialize_app(cred, {"projectId": project_id})
        self._db = firestore.client()

    @staticmethod
    def _geopoint(value) -> GeoPointDTO:
        return GeoPointDTO(latitude=value.latitude, longitude=value.longitude)

    def get_service_request(self, request_id: str) -> ServiceRequestDTO | None:
        doc = self._db.collection("serviceRequests").document(request_id).get()
        if not doc.exists:
            return None
        data = doc.to_dict()
        destination = data.get("destination")
        return ServiceRequestDTO(
            id=doc.id,
            customer_id=data["customerId"],
            service_type=ServiceType(data["serviceType"]),
            zone_id=data["zoneId"],
            zone_name=data.get("zoneName"),
            pickup=self._geopoint(data["pickup"]),
            destination=self._geopoint(destination) if destination else None,
            status=ServiceRequestStatus(data["status"]),
            active=data.get("active", False),
            offered_rider_ids=data.get("offeredRiderIds", []),
            assigned_rider_id=data.get("assignedRiderId"),
            created_at=data["createdAt"],
            updated_at=data["updatedAt"],
            picked_up_at=data.get("pickedUpAt"),
            completed_at=data.get("completedAt"),
            revision=data.get("revision", 0),
        )

    def list_online_riders_in_zone(self, zone_id: str) -> list[RiderPresenceDTO]:
        query = (
            self._db.collection("riderProfiles")
            .where("authorizedZoneIds", "array_contains", zone_id)
            .stream()
        )
        rider_ids = [doc.id for doc in query]
        results: list[RiderPresenceDTO] = []
        for rider_id in rider_ids:
            doc = self._db.collection("riderPresence").document(rider_id).get()
            if not doc.exists:
                continue
            data = doc.to_dict()
            if data.get("availability") != "online":
                continue
            results.append(
                RiderPresenceDTO(
                    rider_id=rider_id,
                    availability=RiderAvailability(data["availability"]),
                    position=self._geopoint(data["position"]),
                    geohash=data["geohash"],
                    accuracy_meters=data["accuracyMeters"],
                    sampled_at=data["sampledAt"],
                    received_at=data["receivedAt"],
                    updated_at=data["updatedAt"],
                )
            )
        return results

    def get_rider_profile(self, rider_id: str) -> RiderProfileDTO | None:
        doc = self._db.collection("riderProfiles").document(rider_id).get()
        if not doc.exists:
            return None
        data = doc.to_dict()
        return RiderProfileDTO(
            rider_id=rider_id,
            approval=data.get("approval", "pending"),
            approved_services=[ServiceType(s) for s in data.get("approvedServices", [])],
            authorized_zone_ids=data.get("authorizedZoneIds", []),
        )

    def list_recent_orders(self, seller_id: str, limit: int = 100) -> list[OrderDTO]:
        query = (
            self._db.collection("orders")
            .where("sellerId", "==", seller_id)
            .order_by("createdAt", direction="DESCENDING")
            .limit(limit)
            .stream()
        )
        orders: list[OrderDTO] = []
        for doc in query:
            data = doc.to_dict()
            orders.append(
                OrderDTO(
                    id=doc.id,
                    seller_id=data["sellerId"],
                    customer_id=data["customerId"],
                    order_status=OrderStatus(data["orderStatus"]),
                    payment_status=PaymentStatus(data["paymentStatus"]),
                    created_at=data["createdAt"],
                    seller_confirmed_at=data.get("sellerConfirmedAt"),
                    completed_at=data.get("completedAt"),
                )
            )
        return orders

    def record_dispatch_model_score(self, event: DispatchEventDTO) -> None:
        self._db.collection("dispatchEvents").document(event.id).set(
            {
                "modelVersion": event.model_version,
                "rank": event.rank,
                "distanceMeters": event.distance_meters,
                "scoredAt": datetime.now(UTC),
            },
            merge=True,
        )
