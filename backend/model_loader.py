"""
Model loader and inference helpers.

This module plugs the trained Random Forest model from the `Sash/Dengue`
project into the Flask backend used by the Next.js dashboard.
"""

from typing import Any, List
import os

import joblib
import pandas as pd

# Paths relative to this backend folder
BASE_DIR = os.path.dirname(__file__)
SASH_DENGUE_DIR = os.path.join(BASE_DIR, "..", "Sash", "Dengue")
MODEL_PATH = os.path.join(SASH_DENGUE_DIR, "models", "rf_model.joblib")

# Kept for convenience; the actual set of regions comes from the CSV/GeoJSON
REGIONS = [
    "Annur",
    "Peelamedu",
    "Gandhipuram",
    "Ganapathy",
    "Kinathukadavu",
    "Mettupalayam",
    "Perur",
    "Podanur",
    "RS Puram",
    "Saibaba Colony",
]

RISK_LABELS = ("Low", "Medium", "High")

_model: Any = None
_features: List[str] = []


def load_model():
    """Load the trained Random Forest model from the Sash project."""
    global _model, _features

    if not os.path.exists(MODEL_PATH):
        # Model not trained yet – callers should handle this case.
        _model = None
        _features = []
        return _model

    data = joblib.load(MODEL_PATH)
    if isinstance(data, dict) and "model" in data:
        _model = data["model"]
        _features = list(data.get("features", []))
    else:
        # Backwards‑compatible: file might contain the bare model
        _model = data
        _features = [
            "rainfall_mm",
            "humidity",
            "temperature_c",
            "population_density",
            "sanitation_score",
        ]
    return _model


def get_model():
    """Return the loaded model (or None if not available)."""
    return _model


def predict_risk(records: list[dict]) -> list[int]:
    """
    Run the Random Forest model on a list of feature dicts.

    Each record should contain at least the feature columns the model expects
    (from `_features`). Returns a list of integer classes:
    0 = Low, 1 = Medium, 2 = High.
    """
    if not records:
        return []

    if _model is None:
        # Fallback heuristic if the model has not been trained/loaded yet.
        out: list[int] = []
        for r in records:
            rf = float(r.get("rainfall_mm", 0) or 0)
            hum = float(r.get("humidity", 0) or 0)
            san = float(r.get("sanitation_score", 100) or 100)
            if rf > 120 and hum > 80 and san < 60:
                out.append(2)
            elif rf > 80 or hum > 85:
                out.append(1)
            else:
                out.append(0)
        return out

    feature_cols = _features or [
        "rainfall_mm",
        "humidity",
        "temperature_c",
        "population_density",
        "sanitation_score",
    ]
    df = pd.DataFrame(records)
    # Only keep columns the model knows about; missing columns become NaN.
    X = df.reindex(columns=feature_cols)
    preds = _model.predict(X)
    return [int(p) for p in preds]

