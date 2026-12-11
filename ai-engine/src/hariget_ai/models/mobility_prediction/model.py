"""Mobility prediction model: forecasts expected online-rider supply per zone/hour.

Intended consumer: capacity planning / rider-incentive tooling, answering
"how many riders do we expect online in zone X at hour Y" - a *planning*
signal, separate from the live dispatch engine's real-time eligibility and
ranking logic (`functions/src/dispatch/*`), which this model does not
replace or call into.
"""

from __future__ import annotations

from dataclasses import dataclass

import pandas as pd
from catboost import CatBoostRegressor

from ...core.exceptions import ModelNotReadyError
from ...registry.model_registry import ModelRegistry
from .features import FEATURE_COLUMNS

DOMAIN = "mobility_prediction"


@dataclass
class MobilitySupplyInput:
    zone_id: str
    hour: int
    day_of_week: int

    def to_dataframe(self) -> pd.DataFrame:
        return pd.DataFrame(
            [{**self.__dict__, "is_weekend": self.day_of_week >= 5}]
        )[FEATURE_COLUMNS]


class MobilityPredictionModel:
    def __init__(self, catboost_model: CatBoostRegressor, version: str) -> None:
        self._model = catboost_model
        self.version = version

    @classmethod
    def load_latest(cls, registry: ModelRegistry) -> MobilityPredictionModel:
        version = registry.latest_version(DOMAIN)
        if version is None:
            raise ModelNotReadyError(
                f"No trained model found for domain '{DOMAIN}'. Run "
                f"`hariget_ai.models.{DOMAIN}.train` first."
            )
        model = CatBoostRegressor()
        model.load_model(str(registry.artifact_path(DOMAIN, version)))
        return cls(model, version)

    def predict(self, features: MobilitySupplyInput) -> float:
        prediction = self._model.predict(features.to_dataframe())
        return max(float(prediction[0]), 0.0)
