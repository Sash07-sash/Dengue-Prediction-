"""
Flask API for Dengue Risk – backed by your trained Random Forest model
and CSVs from the `Sash/Dengue` project.

Frontend expects:
- GET /historical
- GET /future
- GET /geojson
- GET /download/historical
- GET /download/future
"""

import io
import json
import os

import pandas as pd
from flask import Flask, jsonify, request, send_file
from flask_cors import CORS

from model_loader import load_model, get_model, predict_risk, RISK_LABELS
from sms_alerts import send_alert_sms

app = Flask(__name__)
CORS(app)

BASE_DIR = os.path.dirname(__file__)
SASH_DENGUE_DIR = os.path.join(BASE_DIR, "..", "Sash", "Dengue")
HISTORICAL_CSV = os.path.join(SASH_DENGUE_DIR, "data", "syn_zone_with_predictions.csv")
FUTURE_CSV = os.path.join(SASH_DENGUE_DIR, "data", "future_predictions.csv")
GEOJSON_PATH = os.path.join(SASH_DENGUE_DIR, "static", "geo", "coimbatore_regions.geojson")


def _historical_records() -> list[dict]:
    """
    Load historical records from syn_zone_with_predictions.csv and shape them
    into the JSON format expected by the frontend.
    """
    if not os.path.exists(HISTORICAL_CSV):
        return []

    df = pd.read_csv(HISTORICAL_CSV)
    records: list[dict] = []
    for row in df.to_dict(orient="records"):
        risk = int(row.get("predicted_risk", 0) or 0)
        risk = max(0, min(2, risk))
        rec = {
            "region": row.get("region") or row.get("zone"),
            "rainfall_mm": float(row.get("rainfall_mm", 0) or 0),
            "humidity": float(row.get("humidity", 0) or 0),
            "temperature_c": float(row.get("temperature_c", 0) or 0),
            "population_density": float(row.get("population_density", 0) or 0),
            "sanitation_score": float(row.get("sanitation_score", 0) or 0),
            "predicted_risk": risk,
            "predicted_risk_label": RISK_LABELS[risk],
            # extra fields the frontend may choose to use later
            "latitude": row.get("latitude"),
            "longitude": row.get("longitude"),
            "week_start": row.get("week_start"),
            "week_end": row.get("week_end"),
            "dengue_cases": row.get("dengue_cases"),
            "risk_label": row.get("risk_label"),
        }
        records.append(rec)
    return records


def _future_records() -> list[dict]:
    """
    Load future prediction records from future_predictions.csv if available.
    This file is produced by Sash/Dengue/predict_future.py.
    """
    if not os.path.exists(FUTURE_CSV):
        return []

    df = pd.read_csv(FUTURE_CSV)
    records: list[dict] = []
    for row in df.to_dict(orient="records"):
        risk = int(row.get("predicted_risk", 0) or 0)
        risk = max(0, min(2, risk))
        label = row.get("predicted_risk_label") or RISK_LABELS[risk]
        rec = {
            "region": row.get("region") or row.get("zone"),
            "rainfall_mm": float(row.get("rainfall_mm", 0) or 0),
            "humidity": float(row.get("humidity", 0) or 0),
            "temperature_c": float(row.get("temperature_c", 0) or 0),
            "population_density": float(row.get("population_density", 0) or 0),
            "sanitation_score": float(row.get("sanitation_score", 0) or 0),
            "predicted_risk": risk,
            "predicted_risk_label": label,
            "latitude": row.get("latitude"),
            "longitude": row.get("longitude"),
            "week_start": row.get("week_start"),
            "week_end": row.get("week_end"),
        }
        records.append(rec)
    return records


@app.route("/historical")
def historical():
    """
    Historical risk data – directly backed by syn_zone_with_predictions.csv.
    """
    records = _historical_records()
    return jsonify(records)


@app.route("/future")
def future():
    """
    Future/forecast risk data – backed by future_predictions.csv.
    """
    records = _future_records()
    return jsonify(records)


@app.route("/geojson")
def geojson():
    """
    GeoJSON for map, using coimbatore_regions.geojson and average risk
    per region from the historical dataset.
    """
    if not os.path.exists(GEOJSON_PATH):
        # Fallback: empty feature collection
        return jsonify({"type": "FeatureCollection", "features": []})

    if not os.path.exists(HISTORICAL_CSV):
        with open(GEOJSON_PATH, "r", encoding="utf-8") as f:
            gj = json.load(f)
        return jsonify(gj)

    df = pd.read_csv(HISTORICAL_CSV)
    if "predicted_risk" in df.columns and "region" in df.columns:
        grouped = (
            df.groupby("region")["predicted_risk"]
            .mean()
            .round()
            .astype(int)
            .to_dict()
        )
    else:
        grouped = {}

    with open(GEOJSON_PATH, "r", encoding="utf-8") as f:
        gj = json.load(f)

    for feature in gj.get("features", []):
        props = feature.get("properties", {})
        region_name = props.get("region") or props.get("name")
        if not region_name:
            continue
        risk = int(grouped.get(region_name, 0))
        risk = max(0, min(2, risk))
        props["name"] = region_name
        props["risk"] = risk
        props["risk_label"] = RISK_LABELS[risk]
        feature["properties"] = props

    return jsonify(gj)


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
    records = _historical_records()
    return _csv_response(records, "historical.csv")


@app.route("/download/future")
def download_future():
    records = _future_records()
    return _csv_response(records, "future.csv")


@app.route("/alerts/sms", methods=["POST"])
def alerts_sms():
    """
    Send an SMS alert about high risk.

    Expected JSON body:
    {
      "phone": "+91XXXXXXXXXX",
      "message": "High dengue risk in ...",   # optional; server can generate default
      "region": "Gandhipuram",               # optional
      "risk_label": "High"                   # optional
    }
    """
    body = request.get_json(silent=True) or {}
    phone = (body.get("phone") or "").strip()
    custom_message = (body.get("message") or "").strip()
    region = (body.get("region") or "").strip()
    risk_label = (body.get("risk_label") or "High").strip()

    if not phone:
        return jsonify({"ok": False, "error": "Phone number is required"}), 400

    if custom_message:
        msg = custom_message
    else:
        target = region or "your area"
        msg = f"[Dengue AI] {risk_label} dengue risk detected in {target}. Please coordinate field inspection and source reduction immediately."

    result = send_alert_sms(phone, msg)
    status = 200 if result.get("ok") else 500
    return jsonify(result), status


if __name__ == "__main__":
    load_model()
    app.run(host="0.0.0.0", port=5000, debug=True)
