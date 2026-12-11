"""Feature contract for the rider-supply (mobility) prediction model."""

from __future__ import annotations

FEATURE_COLUMNS = ["zone_id", "hour", "day_of_week", "is_weekend"]
CATEGORICAL_FEATURES = ["zone_id"]
TARGET_COLUMN = "online_rider_count"
