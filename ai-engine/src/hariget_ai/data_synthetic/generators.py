"""Synthetic dataset generators used ONLY for pipeline validation.

No real HariGet production data exists for any of the three trainable models
in Phase 1 (see PHASE_01_AI_FOUNDATION_REPORT.md). These generators produce
plausible-but-fabricated tabular data from fixed random seeds so that:

  - the end-to-end feature engineering -> training -> evaluation -> model
    registry pipeline can be exercised and unit-tested, and
  - CI can catch pipeline regressions (e.g. a feature engineering change that
    breaks training) without needing production data access.

Any metric computed against this data describes pipeline correctness, NOT
real-world model performance. Do not use these generators, or models trained
on their output, to make real dispatch, pricing or forecasting decisions.
"""

from __future__ import annotations

import numpy as np
import pandas as pd

ZONE_IDS = [f"zone-{i}" for i in range(1, 6)]
CATEGORIES = ["produce", "grains", "dairy", "prepared_meals", "beverages"]


def generate_mobility_supply_dataset(n_rows: int = 2000, seed: int = 42) -> pd.DataFrame:
    """Synthetic "online riders per zone per hour" supply dataset.

    Target: `online_rider_count`. Designed with a plausible daily/weekly
    seasonality (morning + evening peaks, weekend dip) plus zone-level base
    capacity, so a model has learnable signal without being real data.
    """

    rng = np.random.default_rng(seed)
    zone_base_capacity = {zone: rng.integers(5, 40) for zone in ZONE_IDS}

    hour = rng.integers(0, 24, size=n_rows)
    day_of_week = rng.integers(0, 7, size=n_rows)
    zone_id = rng.choice(ZONE_IDS, size=n_rows)

    peak_effect = np.exp(-((hour - 8) ** 2) / 8) + np.exp(-((hour - 18) ** 2) / 10)
    weekend_effect = np.where(day_of_week >= 5, 0.7, 1.0)
    base_capacity = np.array([zone_base_capacity[z] for z in zone_id])

    noise = rng.normal(0, 2.0, size=n_rows)
    online_rider_count = np.clip(
        base_capacity * (0.4 + 0.6 * peak_effect) * weekend_effect + noise, 0, None
    )

    return pd.DataFrame(
        {
            "zone_id": zone_id,
            "hour": hour,
            "day_of_week": day_of_week,
            "is_weekend": day_of_week >= 5,
            "online_rider_count": online_rider_count,
        }
    )


def generate_delivery_eta_dataset(n_rows: int = 3000, seed: int = 7) -> pd.DataFrame:
    """Synthetic trip-leg ETA dataset (pickup -> destination, in minutes).

    Target: `eta_minutes`, modeled as a function of Haversine distance,
    time-of-day traffic multiplier, and service type, plus noise.
    """

    rng = np.random.default_rng(seed)

    distance_km = rng.exponential(scale=4.0, size=n_rows) + 0.3
    hour = rng.integers(0, 24, size=n_rows)
    service_type = rng.choice(["ride", "mpahira", "parcel"], size=n_rows, p=[0.6, 0.25, 0.15])
    zone_id = rng.choice(ZONE_IDS, size=n_rows)

    rush_hour_multiplier = np.where(np.isin(hour, [7, 8, 17, 18, 19]), 1.6, 1.0)
    service_overhead_minutes = np.select(
        [service_type == "ride", service_type == "mpahira", service_type == "parcel"],
        [1.0, 3.5, 2.0],
    )

    base_speed_kmh = 22.0
    travel_minutes = (distance_km / base_speed_kmh) * 60.0 * rush_hour_multiplier
    noise = rng.normal(0, 1.5, size=n_rows)
    eta_minutes = np.clip(travel_minutes + service_overhead_minutes + noise, 1, None)

    return pd.DataFrame(
        {
            "distance_km": distance_km,
            "hour": hour,
            "is_rush_hour": np.isin(hour, [7, 8, 17, 18, 19]),
            "service_type": service_type,
            "zone_id": zone_id,
            "eta_minutes": eta_minutes,
        }
    )


def generate_marketplace_demand_dataset(n_rows: int = 2500, seed: int = 99) -> pd.DataFrame:
    """Synthetic per-category daily order-count dataset for a seller.

    Target: `order_count`, with category seasonality and weekend effects.
    """

    rng = np.random.default_rng(seed)
    category = rng.choice(CATEGORIES, size=n_rows)
    day_of_week = rng.integers(0, 7, size=n_rows)
    category_base = {
        "produce": 18,
        "grains": 10,
        "dairy": 8,
        "prepared_meals": 25,
        "beverages": 14,
    }
    base = np.array([category_base[c] for c in category])
    weekend_boost = np.where(day_of_week >= 5, 1.4, 1.0)
    noise = rng.normal(0, 2.0, size=n_rows)
    order_count = np.clip(base * weekend_boost + noise, 0, None).round()

    return pd.DataFrame(
        {
            "category": category,
            "day_of_week": day_of_week,
            "is_weekend": day_of_week >= 5,
            "order_count": order_count,
        }
    )
