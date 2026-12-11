"""Exercises the real train -> evaluate -> save -> load -> predict pipeline
for each CatBoost-backed domain, on synthetic data (see module docstring in
`hariget_ai.data_synthetic.generators`). These tests validate pipeline
correctness, not real-world predictive accuracy.
"""

from __future__ import annotations

from hariget_ai.models.delivery_eta.model import DeliveryEtaInput, DeliveryEtaModel
from hariget_ai.models.delivery_eta.train import train as train_delivery_eta
from hariget_ai.models.marketplace_forecasting.model import (
    MarketplaceDemandInput,
    MarketplaceForecastingModel,
)
from hariget_ai.models.marketplace_forecasting.train import train as train_marketplace
from hariget_ai.models.mobility_prediction.model import MobilityPredictionModel, MobilitySupplyInput
from hariget_ai.models.mobility_prediction.train import train as train_mobility


def test_delivery_eta_training_pipeline_end_to_end(registry):
    result = train_delivery_eta(registry=registry, n_rows=400, seed=1)

    assert set(result["metrics"]) == {"mae", "rmse", "r2"}
    assert result["metrics"]["mae"] >= 0
    assert registry.latest_version("delivery_eta") == result["version"]

    model = DeliveryEtaModel.load_latest(registry)
    prediction = model.predict(
        DeliveryEtaInput(
            distance_km=5.0, hour=8, is_rush_hour=True, service_type="ride", zone_id="zone-1"
        )
    )
    assert prediction > 0


def test_mobility_prediction_training_pipeline_end_to_end(registry):
    result = train_mobility(registry=registry, n_rows=400, seed=1)

    assert set(result["metrics"]) == {"mae", "rmse", "r2"}
    model = MobilityPredictionModel.load_latest(registry)
    prediction = model.predict(MobilitySupplyInput(zone_id="zone-1", hour=8, day_of_week=1))
    assert prediction >= 0


def test_marketplace_forecasting_training_pipeline_end_to_end(registry):
    result = train_marketplace(registry=registry, n_rows=400, seed=1)

    assert set(result["metrics"]) == {"mae", "rmse", "r2"}
    model = MarketplaceForecastingModel.load_latest(registry)
    prediction = model.predict(MarketplaceDemandInput(category="produce", day_of_week=1))
    assert prediction >= 0


def test_training_metadata_is_explicitly_marked_synthetic(registry):
    result = train_delivery_eta(registry=registry, n_rows=300, seed=2)
    metadata = registry.load_metadata("delivery_eta", result["version"])
    assert metadata.is_synthetic_data is True
    assert "NOT real" in metadata.training_data_description
