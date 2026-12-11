from __future__ import annotations

from hariget_ai.core.geo import haversine_distance_km, haversine_distance_meters


def test_zero_distance_for_identical_points():
    assert haversine_distance_meters(-1.9441, 30.0619, -1.9441, 30.0619) == 0.0


def test_known_distance_kigali_city_center_to_airport():
    # Kigali city center (~-1.9441, 30.0619) to Kigali International Airport
    # (~-1.9686, 30.1395) is roughly 9-10 km in a straight line.
    km = haversine_distance_km(-1.9441, 30.0619, -1.9686, 30.1395)
    assert 7.0 < km < 12.0


def test_distance_is_symmetric():
    a = haversine_distance_meters(-1.9441, 30.0619, -1.95, 30.08)
    b = haversine_distance_meters(-1.95, 30.08, -1.9441, 30.0619)
    assert a == b
