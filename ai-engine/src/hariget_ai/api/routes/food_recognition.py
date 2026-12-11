from __future__ import annotations

from fastapi import APIRouter, File, Form, UploadFile

from ...models.food_recognition.model import FoodImageRequest, FoodRecognitionModel
from ..schemas.food_recognition import FoodRecognitionResponse

router = APIRouter(prefix="/v1/food-recognition", tags=["food-recognition"])

_model = FoodRecognitionModel()


@router.post("/classify", response_model=FoodRecognitionResponse)
async def classify_food_image(
    seller_id: str = Form(...),
    image: UploadFile = File(...),
) -> FoodRecognitionResponse:
    """Architecture-only in Phase 1: always returns HTTP 501.

    The route, request/response schemas and multipart upload contract exist
    so the frontend and infra can integrate against a stable API shape ahead
    of a future phase implementing real image classification.
    """

    image_bytes = await image.read()
    request = FoodImageRequest(
        seller_id=seller_id,
        image_format=image.content_type or "application/octet-stream",
        image_bytes=image_bytes,
    )
    prediction = _model.predict(request)
    return FoodRecognitionResponse(
        predicted_category=prediction.predicted_category, confidence=prediction.confidence
    )
