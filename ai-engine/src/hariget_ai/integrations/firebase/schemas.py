"""Typed, read-only mirrors of the existing Firestore document shapes.

These Pydantic models intentionally mirror the TypeScript types already in
production in `functions/src/dispatch/schema.ts`, `functions/src/mobility/*`
and `src/marketplace/types.ts`. They exist so the AI engine can consume
Firestore data (once Firebase integration is enabled) without guessing field
names, and so a reviewer can diff this file against the TypeScript source to
confirm the two stay in sync. Fields that are not needed for AI
feature-building are intentionally omitted (this is a narrow read contract,
not a full schema replica).

IMPORTANT: this module defines *shapes only*. It performs no I/O.
"""

from __future__ import annotations

from datetime import datetime
from enum import Enum

from pydantic import BaseModel, Field


class ServiceType(str, Enum):
    RIDE = "ride"
    MPAHIRA = "mpahira"
    PARCEL = "parcel"


class ServiceRequestStatus(str, Enum):
    SEARCHING = "SEARCHING"
    OFFERED = "OFFERED"
    ASSIGNED = "ASSIGNED"
    PICKED_UP = "PICKED_UP"
    IN_PROGRESS = "IN_PROGRESS"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"
    NO_RIDERS_AVAILABLE = "NO_RIDERS_AVAILABLE"


class RiderAvailability(str, Enum):
    ONLINE = "online"
    OFFLINE = "offline"


class OrderStatus(str, Enum):
    """Marketplace order lifecycle - mirrors `src/marketplace/types.ts`.

    Deliberately narrower than the dispatch lifecycle: there is currently no
    rider/delivery leg for marketplace orders (`completed` is reachable only
    via direct seller/buyer confirmation, not a delivery handoff).
    """

    AWAITING_SELLER_CONFIRMATION = "awaiting_seller_confirmation"
    CONFIRMED = "confirmed"
    PREPARING = "preparing"
    READY_FOR_PICKUP = "ready_for_pickup"
    COMPLETED = "completed"
    REJECTED = "rejected"
    CANCELLED = "cancelled"
    EXPIRED = "expired"


class PaymentStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    PAID = "paid"
    FAILED = "failed"
    EXPIRED = "expired"
    REFUND_PENDING = "refund_pending"
    REFUNDED = "refunded"


class GeoPointDTO(BaseModel):
    """Mirrors a Firestore `GeoPoint`."""

    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)


class ServiceRequestDTO(BaseModel):
    """Read-only mirror of a `serviceRequests/{id}` document (`dispatch/schema.ts`)."""

    id: str
    customer_id: str
    service_type: ServiceType
    zone_id: str
    zone_name: str | None = None
    pickup: GeoPointDTO
    destination: GeoPointDTO | None = None
    status: ServiceRequestStatus
    active: bool
    offered_rider_ids: list[str] = Field(default_factory=list)
    assigned_rider_id: str | None = None
    created_at: datetime
    updated_at: datetime
    picked_up_at: datetime | None = None
    completed_at: datetime | None = None
    revision: int = 0


class RiderPresenceDTO(BaseModel):
    """Read-only mirror of a `riderPresence/{riderId}` document (`mobility/presence.ts`)."""

    rider_id: str
    availability: RiderAvailability
    position: GeoPointDTO
    geohash: str
    accuracy_meters: float = Field(gt=0, le=100)
    sampled_at: datetime
    received_at: datetime
    updated_at: datetime


class RiderProfileDTO(BaseModel):
    """Read-only mirror of the subset of `riderProfiles/{riderId}` used for eligibility."""

    rider_id: str
    approval: str
    approved_services: list[ServiceType] = Field(default_factory=list)
    authorized_zone_ids: list[str] = Field(default_factory=list)


class DispatchEventDTO(BaseModel):
    """Read-only mirror of a `dispatchEvents/{id}` document (`dispatch/schema.ts`).

    `policy_version` is the live ranking policy (`"distance-v1"` today - pure
    distance/accuracy/recency ranking, see `dispatch/policy.ts`).
    `model_version` mirrors the `modelVersion` field already reserved (and
    currently `null`) on the production `DispatchEvent` type - this is the
    integration point a future ML-scored ranking policy would populate. The
    AI engine does not write to this field yet; see ARCHITECTURE.md.
    """

    id: str
    service_request_id: str
    rider_id: str
    policy_version: str = "distance-v1"
    model_version: str | None = None
    rank: int | None = None
    distance_meters: float | None = None
    created_at: datetime


class OrderDTO(BaseModel):
    """Read-only mirror of the subset of `orders/{id}` relevant to forecasting."""

    id: str
    seller_id: str
    customer_id: str
    order_status: OrderStatus
    payment_status: PaymentStatus
    created_at: datetime
    seller_confirmed_at: datetime | None = None
    completed_at: datetime | None = None
