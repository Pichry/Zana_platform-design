from __future__ import annotations

from fastapi import APIRouter, Depends

from ...config import Settings, get_settings
from ...models.mobility_prediction.model import MobilityPredictionModel, MobilitySupplyInput
from ...registry.model_registry import ModelRegistry
from ..schemas.mobility import MobilitySupplyRequest, MobilitySupplyResponse

router = APIRouter(prefix="/v1/mobility", tags=["mobility-prediction"])


def get_mobility_model(settings: Settings = Depends(get_settings)) -> MobilityPredictionModel:
    registry = ModelRegistry(store_dir=settings.model_store_dir)
    return MobilityPredictionModel.load_latest(registry)


@router.post("/predict-supply", response_model=MobilitySupplyResponse)
def predict_supply(
    payload: MobilitySupplyRequest,
    model: MobilityPredictionModel = Depends(get_mobility_model),
) -> MobilitySupplyResponse:
    features = MobilitySupplyInput(
        zone_id=payload.zone_id, hour=payload.hour, day_of_week=payload.day_of_week
    )
    prediction = model.predict(features)
    return MobilitySupplyResponse(
        predicted_online_riders=prediction, model_version=model.version
    )
