from __future__ import annotations

from fastapi import APIRouter, File, Form, UploadFile

from ...models.seller_voice_assistant.service import (
    SellerVoiceAssistantService,
    VoiceCommandRequest,
)
from ..schemas.seller_voice import VoiceCommandResponse

router = APIRouter(prefix="/v1/seller-voice", tags=["seller-voice-assistant"])

_service = SellerVoiceAssistantService()


@router.post("/command", response_model=VoiceCommandResponse)
async def submit_voice_command(
    seller_id: str = Form(...),
    audio: UploadFile = File(...),
) -> VoiceCommandResponse:
    """Architecture-only in Phase 1: always returns HTTP 501.

    The route, request/response schemas and multipart upload contract exist
    so the frontend and infra can integrate against a stable API shape ahead
    of a future phase implementing real speech-to-text + intent extraction.
    """

    audio_bytes = await audio.read()
    request = VoiceCommandRequest(
        seller_id=seller_id,
        audio_format=audio.content_type or "application/octet-stream",
        audio_bytes=audio_bytes,
    )
    intent = _service.transcribe_and_extract_intent(request)
    return VoiceCommandResponse(
        intent=intent.intent, confidence=intent.confidence, entities=intent.entities
    )
