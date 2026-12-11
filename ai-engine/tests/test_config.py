from __future__ import annotations

import pytest
from pydantic import ValidationError

from hariget_ai.config import Settings


def test_default_settings_are_safe_and_valid():
    settings = Settings(_env_file=None)
    assert settings.firebase_enabled is False
    assert settings.app_env.value == "development"
    assert "localhost" in settings.allowed_origins_list[0]


def test_firebase_enabled_requires_project_id_and_credentials():
    with pytest.raises(ValidationError):
        Settings(_env_file=None, firebase_enabled=True)


def test_firebase_enabled_requires_existing_credentials_file(tmp_path):
    missing_path = tmp_path / "does-not-exist.json"
    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            firebase_enabled=True,
            firebase_project_id="demo-project",
            firebase_credentials_path=str(missing_path),
        )


def test_firebase_enabled_succeeds_with_existing_credentials_file(tmp_path):
    creds_path = tmp_path / "creds.json"
    creds_path.write_text("{}")
    settings = Settings(
        _env_file=None,
        firebase_enabled=True,
        firebase_project_id="demo-project",
        firebase_credentials_path=str(creds_path),
    )
    assert settings.firebase_enabled is True


def test_rejects_inline_json_in_credentials_path():
    with pytest.raises(ValidationError):
        Settings(_env_file=None, firebase_credentials_path='{"type": "service_account"}')
