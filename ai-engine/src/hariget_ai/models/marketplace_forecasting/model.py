"""Marketplace forecasting model: predicts expected daily order count per category.

Intended to read from `orders`/`publicListings` (via `FirebaseDataPort`) once
enough real order history exists for a seller/category to forecast from -
see `integrations/firebase/interface.py: list_recent_orders`. Phase 1 trains
only on synthetic data (no real order history was available for training).
"""

from __future__ import annotations

from dataclasses import dataclass

import pandas as pd
from catboost import CatBoostRegressor

from ...core.exceptions import ModelNotReadyError
from ...registry.model_registry import ModelRegistry
from .features import FEATURE_COLUMNS

DOMAIN = "marketplace_forecasting"


@dataclass
class MarketplaceDemandInput:
    category: str
    day_of_week: int

    def to_dataframe(self) -> pd.DataFrame:
        return pd.DataFrame(
            [{**self.__dict__, "is_weekend": self.day_of_week >= 5}]
        )[FEATURE_COLUMNS]


class MarketplaceForecastingModel:
    def __init__(self, catboost_model: CatBoostRegressor, version: str) -> None:
        self._model = catboost_model
        self.version = version

    @classmethod
    def load_latest(cls, registry: ModelRegistry) -> MarketplaceForecastingModel:
        version = registry.latest_version(DOMAIN)
        if version is None:
            raise ModelNotReadyError(
                f"No trained model found for domain '{DOMAIN}'. Run "
                f"`hariget_ai.models.{DOMAIN}.train` first."
            )
        model = CatBoostRegressor()
        model.load_model(str(registry.artifact_path(DOMAIN, version)))
        return cls(model, version)

    def predict(self, features: MarketplaceDemandInput) -> float:
        prediction = self._model.predict(features.to_dataframe())
        return max(float(prediction[0]), 0.0)
