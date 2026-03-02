# Integrating Your ML Model with the Dengue Dashboard

The app is **frontend-only**. Right now it uses **random mock data** when no API is running. To use **your** dengue prediction model, you run a small backend that the frontend already knows how to call.

## Overview

1. **Backend** (Flask in `backend/`) exposes 3 main endpoints the frontend expects:
   - `GET /historical` → past risk data (your historical data + model predictions)
   - `GET /future` → forecast risk data (your future inputs + model predictions)
   - `GET /geojson` → map boundaries + risk per region

2. **Data shape** each record must have (exactly what the frontend uses):

   | Field               | Type   | Description                    |
   |---------------------|--------|--------------------------------|
   | `region`            | string | e.g. "RS Puram"                |
   | `rainfall_mm`       | number | Rainfall in mm                 |
   | `humidity`          | number | Humidity %                     |
   | `temperature_c`     | number | Temperature °C                 |
   | `population_density`| number |                                |
   | `sanitation_score`  | number |                                |
   | `predicted_risk`    | 0, 1, 2| 0=Low, 1=Medium, 2=High        |
   | `predicted_risk_label` | "Low" \| "Medium" \| "High" |    |

3. You **plug your model** in `backend/model_loader.py`: load the model once, then in `predict_risk(records)` run it on each record and return a list of 0/1/2.

---

## Step 1: Use the provided backend

From the project root:

```bash
cd backend
pip install -r requirements.txt
```

Add your ML dependencies to `backend/requirements.txt` (e.g. `scikit-learn`, `pandas`, `joblib`, `tensorflow`, etc.).

---

## Step 2: Load your model in `model_loader.py`

In `backend/model_loader.py`:

- **`load_model()`**  
  Load your saved model once at startup (e.g. from `.pkl`, `.joblib`, `.h5`).

  Example (sklearn):

  ```python
  import joblib
  def load_model():
      global _model
      _model = joblib.load("path/to/your_dengue_model.pkl")
      return _model
  ```

- **`predict_risk(records)`**  
  Input: list of dicts, each with at least  
  `rainfall_mm`, `humidity`, `temperature_c`, `population_density`, `sanitation_score`  
  (and optionally `region`).  
  Output: list of integers **0, 1, or 2** (one per record).

  Example (sklearn):

  ```python
  import pandas as pd
  def predict_risk(records: list[dict]) -> list[int]:
      if _model is None:
          return [0] * len(records)
      features = ["rainfall_mm", "humidity", "temperature_c", "population_density", "sanitation_score"]
      X = pd.DataFrame(records)[features]
      preds = _model.predict(X)
      return [int(p) for p in preds]
  ```

If your model uses different feature names, either rename them when building `records` in `app.py` or map them inside `predict_risk` before calling the model.

---

## Step 3: Feed real data in `app.py`

Right now `_get_input_records("historical")` and `_get_input_records("future")` return placeholder data. Replace them with your real data, for example:

- **Historical:** Read from your CSV or DB (one row per region/time), build a list of dicts with the feature keys above, then call `predict_risk(records)` and format the result as in the table.
- **Future:** Same, but with forecast inputs (e.g. predicted weather, population). Your model only needs the same feature set; the backend just returns them with `predicted_risk` and `predicted_risk_label` added.

Keep **region names** consistent with what you use in GeoJSON (and with `REGIONS` in `model_loader.py` if you use it for the map).

---

## Step 4: (Optional) Use real GeoJSON

In `app.py`, the `/geojson` route currently builds minimal polygons. If you have a real GeoJSON for Coimbatore (or your regions), load that file and only set `properties.risk` and `properties.risk_label` from your model output keyed by region name.

---

## Step 5: Run backend + frontend

**Terminal 1 – backend:**

```bash
cd backend
python app.py
```

API runs at **http://localhost:5000**.

**Terminal 2 – frontend:**

In project root create `.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Then:

```bash
npm install
npm run dev
```

Open **http://localhost:3000**. The dashboard will use your API (and thus your ML model) instead of random mock data.

---

## Summary

| What you have        | Where it goes                          |
|----------------------|----------------------------------------|
| Trained model file   | Load in `model_loader.load_model()`    |
| Model prediction     | `model_loader.predict_risk(records)`   |
| Historical/future inputs | `app.py` → `_get_input_records()` (replace with your data) |
| Region list / GeoJSON| `app.py` and optionally `model_loader.REGIONS` |

The frontend does not need any code changes; it already calls `NEXT_PUBLIC_API_URL` and expects the JSON shape above.
