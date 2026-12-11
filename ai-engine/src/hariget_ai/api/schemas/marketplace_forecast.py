from __future__ import annotations

from pydantic import BaseModel, Field


class MarketplaceDemandRequest(BaseModel):
    category: str = Field(min_length=1, examples=["produce"])
    day_of_week: int = Field(ge=0, le=6, description="0=Monday .. 6=Sunday")


class MarketplaceDemandResponse(BaseModel):
    predicted_order_count: float
    model_version: str
    is_synthetic_training_data: bool = True
