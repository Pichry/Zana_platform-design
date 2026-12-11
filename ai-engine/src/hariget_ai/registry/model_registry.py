"""Dataset and model versioning conventions.

Layout on disk (see ARCHITECTURE.md for the full rationale)::

    models_store/
      <domain>/                  e.g. "delivery_eta"
        <version>/                e.g. "2026.12.11-1"
          model.cbm               CatBoost native format
          metadata.json           see ModelMetadata below

    data/
      raw/<domain>/<version>/...
      processed/<domain>/<version>/...

A version string is `YYYY.MM.DD-N`: the date the artifact was produced plus a
same-day sequence number, which sorts correctly both lexicographically and by
recency without depending on a separate database. `ModelRegistry` is the only
code allowed to construct these paths - domain training/inference modules go
through it rather than hardcoding `models_store/...` paths.
"""

from __future__ import annotations

import json
from dataclasses import asdict, dataclass, field
from datetime import UTC, datetime
from pathlib import Path


@dataclass(frozen=True)
class ModelMetadata:
    domain: str
    version: str
    trained_at: str
    framework: str
    feature_names: list[str]
    hyperparameters: dict
    metrics: dict
    training_data_description: str
    is_synthetic_data: bool
    notes: str = ""

    def to_dict(self) -> dict:
        return asdict(self)


@dataclass
class ModelRegistry:
    """Saves/loads versioned model artifacts and their metadata sidecars."""

    store_dir: Path = field(default_factory=lambda: Path("./models_store"))

    def _domain_dir(self, domain: str) -> Path:
        return self.store_dir / domain

    def next_version(self, domain: str) -> str:
        today = datetime.now(UTC).strftime("%Y.%m.%d")
        domain_dir = self._domain_dir(domain)
        existing = [p.name for p in domain_dir.glob(f"{today}-*")] if domain_dir.exists() else []
        sequence = len(existing) + 1
        return f"{today}-{sequence}"

    def save(
        self,
        domain: str,
        version: str,
        model_bytes_writer,
        metadata: ModelMetadata,
        artifact_filename: str = "model.cbm",
    ) -> Path:
        """Persist a model artifact + metadata sidecar under `<domain>/<version>/`.

        `model_bytes_writer` is a callable taking the destination path, so the
        caller controls artifact serialization (e.g. `CatBoost.save_model`).
        """

        version_dir = self._domain_dir(domain) / version
        version_dir.mkdir(parents=True, exist_ok=True)

        artifact_path = version_dir / artifact_filename
        model_bytes_writer(artifact_path)

        metadata_path = version_dir / "metadata.json"
        metadata_path.write_text(json.dumps(metadata.to_dict(), indent=2, default=str))

        return version_dir

    def latest_version(self, domain: str) -> str | None:
        domain_dir = self._domain_dir(domain)
        if not domain_dir.exists():
            return None
        versions = sorted(p.name for p in domain_dir.iterdir() if p.is_dir())
        return versions[-1] if versions else None

    def load_metadata(self, domain: str, version: str) -> ModelMetadata:
        metadata_path = self._domain_dir(domain) / version / "metadata.json"
        data = json.loads(metadata_path.read_text())
        return ModelMetadata(**data)

    def artifact_path(
        self, domain: str, version: str, artifact_filename: str = "model.cbm"
    ) -> Path:
        return self._domain_dir(domain) / version / artifact_filename

    def has_version(self, domain: str, version: str) -> bool:
        return (self._domain_dir(domain) / version / "metadata.json").exists()
