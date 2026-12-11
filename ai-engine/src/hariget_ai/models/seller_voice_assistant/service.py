"""Seller voice assistance: architecture/interface only in Phase 1.

Intended flow once implemented: a seller records a short voice command (e.g.
"mark order 1234 ready for pickup", "add 10 kg of tomatoes at 500 RWF"), the
service transcribes it and extracts a structured intent that the marketplace
frontend (`src/marketplace/PostFoodScreen.tsx`, `SellerOrdersScreen.tsx`) can
act on.

Speech-to-text and intent extraction both require model dependencies outside
the Phase 1 approved stack (CatBoost/Pandas/NumPy/Scikit-learn/FastAPI/
Pydantic/Pytest only - no speech or deep-learning libraries). This module
therefore defines the request/response contract and a `NotImplementedError`
stub so the API surface, schemas and routing exist and are testable, without
claiming a working voice model exists. See ARCHITECTURE.md "Known
limitations" for the dependencies a future phase would add
(e.g. a speech-to-text engine and an NLU/intent model).
"""

from __future__ import annotations

from dataclasses import dataclass

from ...core.exceptions import FeatureNotImplementedError


@dataclass
class VoiceCommandRequest:
    seller_id: str
    audio_format: str
    audio_bytes: bytes
    language_hint: str = "en"


@dataclass
class VoiceCommandIntent:
    intent: str
    confidence: float
    entities: dict


class SellerVoiceAssistantService:
    """Defines the contract; Phase 1 has no working implementation."""

    def transcribe_and_extract_intent(self, request: VoiceCommandRequest) -> VoiceCommandIntent:
        raise FeatureNotImplementedError(
            "Seller voice assistance is an architecture-only placeholder in Phase 1. "
            "It requires a speech-to-text dependency not yet approved for this stack."
        )
