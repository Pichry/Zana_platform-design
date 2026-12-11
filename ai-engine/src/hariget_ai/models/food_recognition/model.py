"""Food/grocery image recognition: architecture/interface only in Phase 1.

Intended to classify or tag listing photos uploaded via
`src/marketplace/PhotoUploader.tsx` (e.g. detect category, flag low-quality
images) to help sellers list products faster and more consistently.

Image classification needs a computer-vision dependency (a CNN/vision
library) outside the Phase 1 approved stack (CatBoost/Pandas/NumPy/
Scikit-learn/FastAPI/Pydantic/Pytest only). This module defines the
request/response contract and a `NotImplementedError` stub so the API
surface, schemas and routing exist and are testable, without claiming a
working recognition model exists. See ARCHITECTURE.md "Known limitations".
"""

from __future__ import annotations

from dataclasses import dataclass

from ...core.exceptions import FeatureNotImplementedError


@dataclass
class FoodImageRequest:
    seller_id: str
    image_format: str
    image_bytes: bytes


@dataclass
class FoodImagePrediction:
    predicted_category: str
    confidence: float


class FoodRecognitionModel:
    """Defines the contract; Phase 1 has no working implementation."""

    def predict(self, request: FoodImageRequest) -> FoodImagePrediction:
        raise FeatureNotImplementedError(
            "Food recognition is an architecture-only placeholder in Phase 1. "
            "It requires a computer-vision dependency not yet approved for this stack."
        )
