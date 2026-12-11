"""Training entrypoint for the marketplace demand forecasting model.

Run directly for a local smoke-training run:

    python -m hariget_ai.models.marketplace_forecasting.train

Trains on SYNTHETIC data only - see module docstring in
`data_synthetic/generators.py`.
"""

from __future__ import annotations

from datetime import UTC, datetime

import catboost
from catboost import CatBoostRegressor, Pool

from ...core.ml_utils import regression_metrics, split_features_target
from ...data_synthetic.generators import generate_marketplace_demand_dataset
from ...logging_config import get_logger
from ...registry.model_registry import ModelMetadata, ModelRegistry
from .features import CATEGORICAL_FEATURES, FEATURE_COLUMNS, TARGET_COLUMN
from .model import DOMAIN

logger = get_logger(__name__)


def train(registry: ModelRegistry | None = None, n_rows: int = 2500, seed: int = 99) -> dict:
    registry = registry or ModelRegistry()
    df = generate_marketplace_demand_dataset(n_rows=n_rows, seed=seed)

    X_train, X_test, y_train, y_test = split_features_target(
        df, FEATURE_COLUMNS, TARGET_COLUMN, seed=seed
    )
    cat_indices = [FEATURE_COLUMNS.index(c) for c in CATEGORICAL_FEATURES]

    hyperparameters = {
        "iterations": 200,
        "depth": 6,
        "learning_rate": 0.1,
        "loss_function": "RMSE",
        "verbose": False,
        "allow_writing_files": False,
        "random_seed": seed,
    }
    model = CatBoostRegressor(**hyperparameters)
    model.fit(Pool(X_train, y_train, cat_features=cat_indices))

    predictions = model.predict(Pool(X_test, cat_features=cat_indices))
    metrics = regression_metrics(y_test.to_numpy(), predictions)
    logger.info("marketplace_forecasting training complete", extra={"metrics": metrics})

    version = registry.next_version(DOMAIN)
    metadata = ModelMetadata(
        domain=DOMAIN,
        version=version,
        trained_at=datetime.now(UTC).isoformat(),
        framework=f"catboost=={catboost.__version__}",
        feature_names=FEATURE_COLUMNS,
        hyperparameters=hyperparameters,
        metrics=metrics,
        training_data_description=(
            "Synthetic dataset from generate_marketplace_demand_dataset(); NOT "
            "real HariGet order data. For pipeline validation only."
        ),
        is_synthetic_data=True,
    )
    registry.save(DOMAIN, version, model.save_model, metadata)

    return {"version": version, "metrics": metrics}


if __name__ == "__main__":
    result = train()
    print(result)
