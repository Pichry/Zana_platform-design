"""Confirms the architecture-only modules (seller voice, food recognition)
are wired up end-to-end as HTTP 501, not silently missing or 404/500."""

from __future__ import annotations

import io


def test_seller_voice_command_returns_not_implemented(client):
    response = client.post(
        "/v1/seller-voice/command",
        data={"seller_id": "seller-1"},
        files={"audio": ("clip.wav", io.BytesIO(b"fake-audio-bytes"), "audio/wav")},
    )
    assert response.status_code == 501
    assert response.json()["error_code"] == "feature_not_implemented"


def test_food_recognition_classify_returns_not_implemented(client):
    response = client.post(
        "/v1/food-recognition/classify",
        data={"seller_id": "seller-1"},
        files={"image": ("photo.jpg", io.BytesIO(b"fake-image-bytes"), "image/jpeg")},
    )
    assert response.status_code == 501
    assert response.json()["error_code"] == "feature_not_implemented"
