"""Live delivery ETA model: predicts trip-leg duration in minutes.

Inputs mirror the Haversine distance the dispatch engine already computes
(`functions/src/dispatch/policy.ts`) plus time-of-day and service type, so
this model could eventually be called from the dispatch flow to replace the
naive distance proxy with a learned ETA - see `integrations/firebase/schemas.py`
(`DispatchEventDTO.model_version`) for the designed integration point. Not
wired into live dispatch in Phase 1.
"""

from __future__ import annotations

from dataclasses import dataclass

import pandas as pd
from catboost import CatBoostRegressor

from ...core.exceptions import ModelNotReadyError
from ...registry.model_registry import ModelRegistry
from .features import CATEGORICAL_FEATURES, FEATURE_COLUMNS

DOMAIN = "delivery_eta"


@dataclass
class DeliveryEtaInput:
    distance_km: float
    hour: int
    is_rush_hour: bool
    service_type: str
    zone_id: str

    def to_dataframe(self) -> pd.DataFrame:
        return pd.DataFrame([self.__dict__])[FEATURE_COLUMNS]


class DeliveryEtaModel:
    """Thin wrapper around a trained `CatBoostRegressor` for this domain."""

    def __init__(self, catboost_model: CatBoostRegressor, version: str) -> None:
        self._model = catboost_model
        self.version = version

    @classmethod
    def load_latest(cls, registry: ModelRegistry) -> DeliveryEtaModel:
        version = registry.latest_version(DOMAIN)
        if version is None:
            raise ModelNotReadyError(
                f"No trained model found for domain '{DOMAIN}'. Run "
                f"`hariget_ai.models.{DOMAIN}.train` first."
            )
        artifact_path = registry.artifact_path(DOMAIN, version)
        model = CatBoostRegressor()
        model.load_model(str(artifact_path))
        return cls(model, version)

    def predict(self, features: DeliveryEtaInput) -> float:
        prediction = self._model.predict(features.to_dataframe())
        return max(float(prediction[0]), 0.0)

    @staticmethod
    def cat_feature_indices() -> list[int]:
        return [FEATURE_COLUMNS.index(col) for col in CATEGORICAL_FEATURES]
