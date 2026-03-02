"""
Flask API for Dengue Risk – connect your ML model in model_loader.py.
Frontend expects: GET /historical, /future, /geojson and optional /download/historical, /download/future.
"""

import csv
import io
from flask import Flask, jsonify, send_file
from flask_cors import CORS

from model_loader import load_model, get_model, predict_risk, REGIONS, RISK_LABELS

app = Flask(__name__)
CORS(app)


def _record(region: str, rainfall_mm: float, humidity: float, temperature_c: float,
            population_density: float, sanitation_score: float, risk: int) -> dict:
    return {
        "region": region,
        "rainfall_mm": round(rainfall_mm, 1),
        "humidity": round(humidity, 1),
        "temperature_c": round(temperature_c, 1),
        "population_density": round(population_density, 1),
        "sanitation_score": round(sanitation_score, 1),
        "predicted_risk": risk,
        "predicted_risk_label": RISK_LABELS[risk],
    }


def _get_input_records(source: str) -> list[dict]:
    """
    Get feature records for prediction. Replace this with your real data source:
    - Read from CSV/DB for historical, or
    - Use same + future dates for forecast.
    """
    # Placeholder: minimal fake rows so you can test the API; replace with your data.
    import random
    random.seed(42)
    records = []
    for i, region in enumerate(REGIONS):
        records.append({
            "region": region,
            "rainfall_mm": 20 + random.random() * 160,
            "humidity": 60 + random.random() * 35,
            "temperature_c": 26 + random.random() * 8,
            "population_density": 2000 + random.random() * 10000,
            "sanitation_score": 40 + random.random() * 55,
        })
    return records


def _records_to_api(records: list[dict], risk_classes: list[int]) -> list[dict]:
    out = []
    for r, risk in zip(records, risk_classes):
        risk = max(0, min(2, int(risk)))
        out.append(_record(
            r["region"],
            r["rainfall_mm"],
            r["humidity"],
            r["temperature_c"],
            r["population_density"],
            r["sanitation_score"],
            risk,
        ))
    return out


@app.route("/historical")
def historical():
    """Historical risk data – use your past data + model predictions."""
    records = _get_input_records("historical")
    risks = predict_risk(records)
    return jsonify(_records_to_api(records, risks))


@app.route("/future")
def future():
    """Forecast risk data – use your future/forecast inputs + model."""
    records = _get_input_records("future")
    risks = predict_risk(records)
    return jsonify(_records_to_api(records, risks))


@app.route("/geojson")
def geojson():
    """GeoJSON for map. Uses /historical risk per region; replace with your boundaries."""
    records = _get_input_records("historical")
    risks = predict_risk(records)
    risk_by_region = {r["region"]: risks[i] for i, r in enumerate(records)}

    features = []
    for i, name in enumerate(REGIONS):
        risk = risk_by_region.get(name, 0)
        features.append({
            "type": "Feature",
            "properties": {
                "name": name,
                "risk": risk,
                "risk_label": RISK_LABELS[risk],
            },
            "geometry": {
                "type": "Polygon",
                "coordinates": [[
                    [77.0 + i * 0.02, 11.0],
                    [77.02 + i * 0.02, 11.0],
                    [77.02 + i * 0.02, 11.02],
                    [77.0 + i * 0.02, 11.02],
                    [77.0 + i * 0.02, 11.0],
                ]],
            },
        })
    return jsonify({"type": "FeatureCollection", "features": features})


def _csv_response(records: list[dict], filename: str):
    if not records:
        buf = io.BytesIO(b"")
    else:
        buf = io.StringIO()
        w = csv.DictWriter(buf, fieldnames=records[0].keys())
        w.writeheader()
        w.writerows(records)
        buf = io.BytesIO(buf.getvalue().encode("utf-8"))
    buf.seek(0)
    return send_file(buf, mimetype="text/csv", as_attachment=True, download_name=filename)


@app.route("/download/historical")
def download_historical():
    records = _get_input_records("historical")
    risks = predict_risk(records)
    api_records = _records_to_api(records, risks)
    return _csv_response(api_records, "historical.csv")


@app.route("/download/future")
def download_future():
    records = _get_input_records("future")
    risks = predict_risk(records)
    api_records = _records_to_api(records, risks)
    return _csv_response(api_records, "future.csv")


if __name__ == "__main__":
    load_model()
    app.run(host="0.0.0.0", port=5000, debug=True)
