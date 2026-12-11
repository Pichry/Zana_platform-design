from __future__ import annotations

from pydantic import BaseModel


class VoiceCommandResponse(BaseModel):
    """Shape a future implementation would return. Not reachable in Phase 1 -
    the route raises HTTP 501 before any response body is constructed."""

    intent: str
    confidence: float
    entities: dict
