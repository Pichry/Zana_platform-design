from __future__ import annotations

from hariget_ai.registry.model_registry import ModelMetadata, ModelRegistry


def _write_metadata(registry: ModelRegistry, domain: str, version: str) -> ModelMetadata:
    metadata = ModelMetadata(
        domain=domain,
        version=version,
        trained_at="2026-01-01T00:00:00+00:00",
        framework="catboost==1.2.5",
        feature_names=["a", "b"],
        hyperparameters={"iterations": 10},
        metrics={"mae": 1.0},
        training_data_description="synthetic",
        is_synthetic_data=True,
    )
    registry.save(domain, version, lambda path: path.write_text("fake-artifact"), metadata)
    return metadata


def test_next_version_increments_within_same_day(registry: ModelRegistry):
    v1 = registry.next_version("delivery_eta")
    _write_metadata(registry, "delivery_eta", v1)
    v2 = registry.next_version("delivery_eta")
    assert v1 != v2
    assert v1.rsplit("-", 1)[0] == v2.rsplit("-", 1)[0]


def test_latest_version_returns_none_when_untrained(registry: ModelRegistry):
    assert registry.latest_version("delivery_eta") is None


def test_save_and_load_metadata_round_trips(registry: ModelRegistry):
    version = registry.next_version("mobility_prediction")
    metadata = _write_metadata(registry, "mobility_prediction", version)

    loaded = registry.load_metadata("mobility_prediction", version)
    assert loaded == metadata
    assert registry.latest_version("mobility_prediction") == version
    assert registry.has_version("mobility_prediction", version)
    assert registry.artifact_path("mobility_prediction", version).read_text() == "fake-artifact"
