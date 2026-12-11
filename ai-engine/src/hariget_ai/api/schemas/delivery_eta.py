from __future__ import annotations

from pydantic import BaseModel, Field

from ...integrations.firebase.schemas import ServiceType


class DeliveryEtaRequest(BaseModel):
    distance_km: float = Field(gt=0, le=200)
    hour: int = Field(ge=0, le=23)
    service_type: ServiceType
    zone_id: str = Field(min_length=1, examples=["zone-1"])


class DeliveryEtaResponse(BaseModel):
    eta_minutes: float
    model_version: str
    is_synthetic_training_data: bool = True
