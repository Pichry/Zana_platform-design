"""Geo utilities consistent with the existing Firebase backend's conventions.

The dispatch engine (`functions/src/dispatch/policy.ts`, `geography.ts`) ranks
rider candidates by true Haversine distance and queries Firestore via
geohash range bounds (geofire-common). This module mirrors the Haversine
calculation so ETA/mobility features are computed the same way distances are
computed on the backend, rather than introducing a second, divergent notion
of "distance".
"""

from __future__ import annotations

import math

EARTH_RADIUS_METERS = 6_371_000.0


def haversine_distance_meters(
    lat1: float, lon1: float, lat2: float, lon2: float
) -> float:
    """Great-circle distance between two lat/lon points, in meters."""

    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    d_phi = math.radians(lat2 - lat1)
    d_lambda = math.radians(lon2 - lon1)

    a = (
        math.sin(d_phi / 2) ** 2
        + math.cos(phi1) * math.cos(phi2) * math.sin(d_lambda / 2) ** 2
    )
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return EARTH_RADIUS_METERS * c


def haversine_distance_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    return haversine_distance_meters(lat1, lon1, lat2, lon2) / 1000.0
