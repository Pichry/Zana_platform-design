"""Training entrypoint for the delivery ETA model.

Run directly for a local smoke-training run:

    python -m hariget_ai.models.delivery_eta.train

Trains on SYNTHETIC data only (see `data_synthetic/generators.py`). The
returned/logged metrics describe pipeline correctness on fabricated data, not
real-world ETA accuracy.
"""

from __future__ import annotations

from datetime import UTC, datetime

import catboost
from catboost import CatBoostRegressor, Pool

from ...core.ml_utils import regression_metrics, split_features_target
from ...data_synthetic.generators import generate_delivery_eta_dataset
from ...logging_config import get_logger
from ...registry.model_registry import ModelMetadata, ModelRegistry
from .features import CATEGORICAL_FEATURES, FEATURE_COLUMNS, TARGET_COLUMN
from .model import DOMAIN

logger = get_logger(__name__)


def train(registry: ModelRegistry | None = None, n_rows: int = 3000, seed: int = 7) -> dict:
    registry = registry or ModelRegistry()
    df = generate_delivery_eta_dataset(n_rows=n_rows, seed=seed)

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
    logger.info("delivery_eta training complete", extra={"metrics": metrics})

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
            "Synthetic dataset from generate_delivery_eta_dataset(); NOT real "
            "HariGet trip data. For pipeline validation only."
        ),
        is_synthetic_data=True,
    )
    registry.save(DOMAIN, version, model.save_model, metadata)

    return {"version": version, "metrics": metrics}


if __name__ == "__main__":
    result = train()
    print(result)
