from __future__ import annotations

from datetime import UTC, datetime

from hariget_ai.integrations.firebase.schemas import (
    DispatchEventDTO,
    GeoPointDTO,
    RiderAvailability,
    RiderPresenceDTO,
    RiderProfileDTO,
)
from hariget_ai.integrations.firebase.stub_client import StubFirebaseDataPort


def _presence(rider_id: str, availability: RiderAvailability) -> RiderPresenceDTO:
    now = datetime.now(UTC)
    return RiderPresenceDTO(
        rider_id=rider_id,
        availability=availability,
        position=GeoPointDTO(latitude=-1.95, longitude=30.06),
        geohash="kx8c1",
        accuracy_meters=15.0,
        sampled_at=now,
        received_at=now,
        updated_at=now,
    )


def test_lists_only_online_riders_authorized_for_zone():
    port = StubFirebaseDataPort(
        rider_presence={
            "rider-1": _presence("rider-1", RiderAvailability.ONLINE),
            "rider-2": _presence("rider-2", RiderAvailability.OFFLINE),
            "rider-3": _presence("rider-3", RiderAvailability.ONLINE),
        },
        rider_profiles={
            "rider-1": RiderProfileDTO(
                rider_id="rider-1", approval="approved", authorized_zone_ids=["zone-1"]
            ),
            "rider-2": RiderProfileDTO(
                rider_id="rider-2", approval="approved", authorized_zone_ids=["zone-1"]
            ),
            "rider-3": RiderProfileDTO(
                rider_id="rider-3", approval="approved", authorized_zone_ids=["zone-2"]
            ),
        },
    )

    result = port.list_online_riders_in_zone("zone-1")

    assert [r.rider_id for r in result] == ["rider-1"]


def test_record_dispatch_model_score_is_recorded_not_discarded():
    port = StubFirebaseDataPort()
    event = DispatchEventDTO(
        id="event-1",
        service_request_id="req-1",
        rider_id="rider-1",
        model_version="delivery_eta-2026.01.01-1",
        rank=1,
        distance_meters=1200.0,
        created_at=datetime.now(UTC),
    )

    port.record_dispatch_model_score(event)

    assert port.recorded_scores == [event]
