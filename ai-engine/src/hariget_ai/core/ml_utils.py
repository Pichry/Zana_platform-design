"""Shared training/evaluation helpers used by the three CatBoost-backed domains.

Kept intentionally small: just the regression-metric computation and a
train/test split wrapper that every domain's `train.py` needs identically.
Feature selection and category columns remain domain-specific.
"""

from __future__ import annotations

import numpy as np
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.model_selection import train_test_split


def regression_metrics(y_true: np.ndarray, y_pred: np.ndarray) -> dict[str, float]:
    return {
        "mae": float(mean_absolute_error(y_true, y_pred)),
        "rmse": float(root_mean_squared_error(y_true, y_pred)),
        "r2": float(r2_score(y_true, y_pred)),
    }


def split_features_target(df, feature_columns: list[str], target_column: str, seed: int = 0):
    X = df[feature_columns]
    y = df[target_column]
    return train_test_split(X, y, test_size=0.2, random_state=seed)
