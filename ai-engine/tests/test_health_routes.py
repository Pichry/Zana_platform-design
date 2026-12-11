from __future__ import annotations


def test_liveness_returns_ok(client):
    response = client.get("/health/live")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


def test_readiness_reports_untrained_models_without_failing(client):
    response = client.get("/health/ready")
    assert response.status_code == 200
    body = response.json()
    assert body["firebase_integration_enabled"] is False
    domains = {m["domain"] for m in body["models"]}
    assert domains == {"mobility_prediction", "delivery_eta", "marketplace_forecasting"}
    assert all(m["latest_version"] is None for m in body["models"])


def test_readiness_reflects_trained_model_version(client, registry):
    from hariget_ai.models.delivery_eta.train import train

    result = train(registry=registry, n_rows=300, seed=3)

    response = client.get("/health/ready")
    body = response.json()
    eta_status = next(m for m in body["models"] if m["domain"] == "delivery_eta")
    assert eta_status["latest_version"] == result["version"]
