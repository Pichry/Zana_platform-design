from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from hariget_ai.config import get_settings
from hariget_ai.main import create_app
from hariget_ai.registry.model_registry import ModelRegistry


@pytest.fixture
def model_store_dir(tmp_path, monkeypatch):
    store_dir = tmp_path / "models_store"
    store_dir.mkdir()
    monkeypatch.setenv("MODEL_STORE_DIR", str(store_dir))
    monkeypatch.setenv("FIREBASE_ENABLED", "false")
    get_settings.cache_clear()
    yield store_dir
    get_settings.cache_clear()


@pytest.fixture
def registry(model_store_dir) -> ModelRegistry:
    return ModelRegistry(store_dir=model_store_dir)


@pytest.fixture
def client(model_store_dir) -> TestClient:
    app = create_app()
    return TestClient(app)
