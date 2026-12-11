"""Feature contract for the marketplace demand forecasting model."""

from __future__ import annotations

FEATURE_COLUMNS = ["category", "day_of_week", "is_weekend"]
CATEGORICAL_FEATURES = ["category"]
TARGET_COLUMN = "order_count"
