from __future__ import annotations

from pydantic import BaseModel, Field


class MobilitySupplyRequest(BaseModel):
    zone_id: str = Field(min_length=1, examples=["zone-1"])
    hour: int = Field(ge=0, le=23)
    day_of_week: int = Field(ge=0, le=6, description="0=Monday .. 6=Sunday")


class MobilitySupplyResponse(BaseModel):
    predicted_online_riders: float
    model_version: str
    is_synthetic_training_data: bool = True
