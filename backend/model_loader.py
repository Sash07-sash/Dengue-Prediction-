"""
Plug your dengue prediction model here.
- load_model(): load your trained model (e.g. from .pkl, .joblib, or .h5).
- predict_risk(features): return risk level 0=Low, 1=Medium, 2=High per record.
"""

from typing import Any

# Example: REGIONS list – replace with your actual region names (e.g. from CSV/GeoJSON).
REGIONS = [
    "RS Puram", "Gandhipuram", "Saibaba Colony", "Peelamedu", "Sitra",
    "Avinashi Road", "Trichy Road", "Mettupalayam Road", "Kovaipudur", "Saravanampatti",
    "Vadavalli", "Thudiyalur", "Singanallur", "Kuniyamuthur", "Ukadam",
]

RISK_LABELS = ("Low", "Medium", "High")

_model: Any = None


def load_model():
    """Load your trained model from disk. Called once at app startup."""
    global _model
    # TODO: Replace with your actual model loading, e.g.:
    # import joblib
    # _model = joblib.load("path/to/your_dengue_model.pkl")
    _model = None
    return _model


def get_model():
    """Return the loaded model (or None if not using a model yet)."""
    return _model


def predict_risk(records: list[dict]) -> list[int]:
    """
    Run your ML model on a list of feature dicts; return list of risk classes.
    Each record has at least: rainfall_mm, humidity, temperature_c, population_density, sanitation_score.
    Return one of 0 (Low), 1 (Medium), 2 (High) per record.
    """
    if _model is None:
        # Fallback: simple rule-based (replace with your model inference)
        out = []
        for r in records:
            rf = r.get("rainfall_mm", 0)
            hum = r.get("humidity", 0)
            san = r.get("sanitation_score", 100)
            if rf > 120 and hum > 80 and san < 60:
                out.append(2)
            elif rf > 80 or hum > 85:
                out.append(1)
            else:
                out.append(0)
        return out

    # TODO: Use your model. Example for sklearn-style model:
    # import pandas as pd
    # features = ["rainfall_mm", "humidity", "temperature_c", "population_density", "sanitation_score"]
    # X = pd.DataFrame(records)[features]
    # return _model.predict(X).astype(int).tolist()
    return [0] * len(records)
