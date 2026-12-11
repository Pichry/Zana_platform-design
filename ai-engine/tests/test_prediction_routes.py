from __future__ import annotations


def test_mobility_predict_returns_503_when_untrained(client):
    response = client.post(
        "/v1/mobility/predict-supply",
        json={"zone_id": "zone-1", "hour": 8, "day_of_week": 1},
    )
    assert response.status_code == 503
    assert response.json()["error_code"] == "model_not_ready"


def test_mobility_predict_succeeds_once_trained(client, registry):
    from hariget_ai.models.mobility_prediction.train import train

    train(registry=registry, n_rows=300, seed=4)

    response = client.post(
        "/v1/mobility/predict-supply",
        json={"zone_id": "zone-1", "hour": 8, "day_of_week": 1},
    )
    assert response.status_code == 200
    body = response.json()
    assert body["predicted_online_riders"] >= 0
    assert body["is_synthetic_training_data"] is True


def test_mobility_predict_rejects_invalid_hour(client, registry):
    from hariget_ai.models.mobility_prediction.train import train

    train(registry=registry, n_rows=300, seed=4)

    response = client.post(
        "/v1/mobility/predict-supply",
        json={"zone_id": "zone-1", "hour": 42, "day_of_week": 1},
    )
    assert response.status_code == 422


def test_delivery_eta_predict_succeeds_once_trained(client, registry):
    from hariget_ai.models.delivery_eta.train import train

    train(registry=registry, n_rows=300, seed=5)

    response = client.post(
        "/v1/delivery-eta/predict",
        json={"distance_km": 4.2, "hour": 18, "service_type": "ride", "zone_id": "zone-1"},
    )
    assert response.status_code == 200
    assert response.json()["eta_minutes"] > 0


def test_delivery_eta_rejects_invalid_service_type(client, registry):
    from hariget_ai.models.delivery_eta.train import train

    train(registry=registry, n_rows=300, seed=5)

    response = client.post(
        "/v1/delivery-eta/predict",
        json={"distance_km": 4.2, "hour": 18, "service_type": "scooter", "zone_id": "zone-1"},
    )
    assert response.status_code == 422


def test_marketplace_forecast_succeeds_once_trained(client, registry):
    from hariget_ai.models.marketplace_forecasting.train import train

    train(registry=registry, n_rows=300, seed=6)

    response = client.post(
        "/v1/marketplace-forecast/predict-demand",
        json={"category": "produce", "day_of_week": 5},
    )
    assert response.status_code == 200
    assert response.json()["predicted_order_count"] >= 0
