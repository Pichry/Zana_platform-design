from __future__ import annotations

from fastapi import APIRouter, Depends

from ...config import Settings, get_settings
from ...models.delivery_eta.model import DeliveryEtaInput, DeliveryEtaModel
from ...registry.model_registry import ModelRegistry
from ..schemas.delivery_eta import DeliveryEtaRequest, DeliveryEtaResponse

router = APIRouter(prefix="/v1/delivery-eta", tags=["delivery-eta"])

_RUSH_HOURS = {7, 8, 17, 18, 19}


def get_delivery_eta_model(settings: Settings = Depends(get_settings)) -> DeliveryEtaModel:
    registry = ModelRegistry(store_dir=settings.model_store_dir)
    return DeliveryEtaModel.load_latest(registry)


@router.post("/predict", response_model=DeliveryEtaResponse)
def predict_eta(
    payload: DeliveryEtaRequest,
    model: DeliveryEtaModel = Depends(get_delivery_eta_model),
) -> DeliveryEtaResponse:
    features = DeliveryEtaInput(
        distance_km=payload.distance_km,
        hour=payload.hour,
        is_rush_hour=payload.hour in _RUSH_HOURS,
        service_type=payload.service_type.value,
        zone_id=payload.zone_id,
    )
    prediction = model.predict(features)
    return DeliveryEtaResponse(eta_minutes=prediction, model_version=model.version)
