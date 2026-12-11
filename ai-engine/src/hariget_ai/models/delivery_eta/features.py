"""Feature contract for the live delivery ETA model."""

from __future__ import annotations

FEATURE_COLUMNS = ["distance_km", "hour", "is_rush_hour", "service_type", "zone_id"]
CATEGORICAL_FEATURES = ["service_type", "zone_id"]
TARGET_COLUMN = "eta_minutes"
