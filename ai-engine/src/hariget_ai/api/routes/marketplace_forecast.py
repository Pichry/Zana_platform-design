from __future__ import annotations

from fastapi import APIRouter, Depends

from ...config import Settings, get_settings
from ...models.marketplace_forecasting.model import (
    MarketplaceDemandInput,
    MarketplaceForecastingModel,
)
from ...registry.model_registry import ModelRegistry
from ..schemas.marketplace_forecast import MarketplaceDemandRequest, MarketplaceDemandResponse

router = APIRouter(prefix="/v1/marketplace-forecast", tags=["marketplace-forecasting"])


def get_marketplace_model(
    settings: Settings = Depends(get_settings),
) -> MarketplaceForecastingModel:
    registry = ModelRegistry(store_dir=settings.model_store_dir)
    return MarketplaceForecastingModel.load_latest(registry)


@router.post("/predict-demand", response_model=MarketplaceDemandResponse)
def predict_demand(
    payload: MarketplaceDemandRequest,
    model: MarketplaceForecastingModel = Depends(get_marketplace_model),
) -> MarketplaceDemandResponse:
    features = MarketplaceDemandInput(category=payload.category, day_of_week=payload.day_of_week)
    prediction = model.predict(features)
    return MarketplaceDemandResponse(
        predicted_order_count=prediction, model_version=model.version
    )
