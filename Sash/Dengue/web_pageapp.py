"""
Flask Dengue Dashboard — Coimbatore (choropleth GeoJSON map)
- Historical & Future pages
- Choropleth map (GeoJSON) that shades each region polygon by predicted risk
- Search, download, pie & bar charts
"""

from flask import Flask, render_template_string, request, send_file
import pandas as pd
import os
import json
import joblib

app = Flask(__name__)

# ---------- PATHS ----------
HISTORICAL_CSV = "data/syn_zone_with_predictions.csv"
FUTURE_CSV = "data/future_predictions.csv"
MODEL_PATH = "models/rf_model.joblib"
GEOJSON_PATH_STATIC = "/static/geo/coimbatore_regions.geojson"  # served by Flask's static folder

# ---------- HELPERS ----------
RISK_MAP = {0: "Low", 1: "Medium", 2: "High"}
RISK_COLOR = {"Low": "#28a745", "Medium": "#ff922b", "High": "#dc3545"}  # green, orange, red

def load_csv(path):
    """Load CSV safely and normalize columns used by the UI."""
    if not os.path.exists(path):
        return None
    df = pd.read_csv(path)
    if "predicted_risk_label" not in df.columns and "predicted_risk" in df.columns:
        df["predicted_risk_label"] = df["predicted_risk"].map(RISK_MAP)
    if "region" not in df.columns and "zone" in df.columns:
        df = df.rename(columns={"zone": "region"})
    return df

def filter_df(df, q):
    """Filter dataframe by query string (case-insensitive)."""
    if df is None or not q:
        return df
    q = q.strip().lower()
    mask = df.astype(str).apply(lambda r: r.str.lower().str.contains(q).any(), axis=1)
    return df[mask]

def get_pie_data(df):
    if df is None or "predicted_risk_label" not in df.columns:
        return {"labels": [], "values": []}
    counts = df["predicted_risk_label"].value_counts().reindex(["Low","Medium","High"]).fillna(0)
    return {"labels": counts.index.tolist(), "values": counts.values.tolist()}

def get_bar_data(df):
    if df is None or "region" not in df.columns or "predicted_risk" not in df.columns:
        return {"x": [], "y": []}
    avg = df.groupby("region")["predicted_risk"].mean().sort_values(ascending=False)
    return {"x": avg.index.tolist(), "y": [round(v,3) for v in avg.values.tolist()]}

def get_map_points(df):
    """
    Build aggregated map points per region.
    Returns list of dicts: {region, lat, lon, label, numeric}
    numeric is 0/1/2 used for choropleth z values.
    """
    if df is None or "latitude" not in df.columns or "longitude" not in df.columns or "region" not in df.columns:
        return []
    # aggregate per region: mean coords, take max numeric risk (conservative)
    agg = df.groupby("region").agg({
        "latitude": "mean",
        "longitude": "mean",
        "predicted_risk": "max",
        "predicted_risk_label": lambda s: s.dropna().mode().iloc[0] if not s.dropna().empty else "Low"
    }).reset_index()

    points = []
    for _, row in agg.iterrows():
        try:
            numeric = int(row["predicted_risk"])
        except Exception:
            # if predicted_risk is missing or non-numeric, map labels
            rev = {"Low":0,"Medium":1,"High":2}
            numeric = rev.get(str(row["predicted_risk_label"]), 0)
        points.append({
            "region": row["region"],
            "lat": float(row["latitude"]),
            "lon": float(row["longitude"]),
            "label": row["predicted_risk_label"],
            "numeric": numeric
        })
    # Restrict to Coimbatore bounding box to avoid stray points
    return [p for p in points if 10.6 <= p["lat"] <= 11.4 and 76.6 <= p["lon"] <= 77.4]

def model_info():
    if os.path.exists(MODEL_PATH):
        try:
            data = joblib.load(MODEL_PATH)
            m = data.get("model", None) if isinstance(data, dict) else None
            if m is not None:
                return f"Random Forest ({getattr(m, 'n_estimators', '?')} trees)"
        except Exception:
            pass
    return "Model not found"

# ---------- TEMPLATE ----------
TEMPLATE = """
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Dengue Risk Dashboard — Coimbatore</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
  <script src="https://cdn.plot.ly/plotly-latest.min.js"></script>
  <style>
    body { background:#f7f9fb; padding:2rem; }
    .card { border-radius:12px; box-shadow:0 4px 18px rgba(0,0,0,0.05); }
    .nav-link.active { background:linear-gradient(90deg,#198754,#20c997); color:#fff!important; }
    .chart { height:350px; }
    .map-container { height:600px; }
    footer { color:#777; font-size:0.85rem; }
  </style>
</head>
<body>
<div class="container">

  <div class="d-flex justify-content-between align-items-center mb-3">
    <h2>🦟 Dengue Risk — Coimbatore</h2>
    <div class="text-muted small">Model: {{ model_info }}</div>
  </div>

  <ul class="nav nav-pills mb-3">
    <li class="nav-item"><a href="{{ url_for('historical') }}" class="nav-link {% if page=='historical' %}active{% endif %}">Historical Data</a></li>
    <li class="nav-item"><a href="{{ url_for('future') }}" class="nav-link {% if page=='future' %}active{% endif %}">Future Forecast</a></li>
    <li class="nav-item"><a href="{{ url_for('map_historical') }}" class="nav-link {% if page=='map_hist' %}active{% endif %}">Historical Map</a></li>
    <li class="nav-item"><a href="{{ url_for('map_future') }}" class="nav-link {% if page=='map_future' %}active{% endif %}">Future Map</a></li>
  </ul>

  <form method="get" class="d-flex mb-3">
    <input class="form-control me-2" name="q" placeholder="Search region or risk level..." value="{{ q|default('') }}">
    <button class="btn btn-success" type="submit">Search</button>
    <a class="btn btn-outline-secondary ms-2" href="{{ request.path }}">Reset</a>
  </form>

  {% if not data_available %}
    <div class="alert alert-warning">⚠️ No data found for this page.</div>
  {% else %}
  
  <div class="row g-3 mb-4">
    <div class="col-md-4">
      <div class="card p-3 h-100">
        <h6>Risk Distribution</h6>
        <div id="pie" class="chart"></div>
      </div>
    </div>
    <div class="col-md-8">
      <div class="card p-3 h-100">
        <h6>Average Risk by Region</h6>
        <div id="bar" class="chart"></div>
      </div>
    </div>
  </div>

  {% if page.startswith('map') %}
    <div class="card p-3 mb-4">
      <h6>Geo Map of {{ 'Historical' if page=='map_hist' else 'Future' }} Dengue Risk</h6>
      <div id="geoMap" class="map-container"></div>
    </div>
  {% endif %}

  <div class="card p-3">
    <h6>Data Table (Top 200 Rows)</h6>
    <div style="max-height:380px;overflow:auto;">{{ table|safe }}</div>
  </div>

  {% endif %}

  <footer class="text-center mt-4">© 2025 Dengue Risk Predictor — Coimbatore</footer>
</div>

<script>
const pie = {{ pie_json|safe }};
const bar = {{ bar_json|safe }};
const map_points = {{ map_json|safe }};

// PIE
if (pie && pie.labels.length) {
  Plotly.newPlot('pie', [{
    values: pie.values,
    labels: pie.labels,
    type: 'pie',
    hole: 0.45,
    marker: {colors:['#28a745','#ff922b','#dc3545']}
  }], {margin:{t:10,l:10,r:10,b:10}});
}

// BAR
if (bar && bar.x.length) {
  Plotly.newPlot('bar', [{
    x: bar.y.slice().reverse(),
    y: bar.x.slice().reverse(),
    orientation: 'h',
    type: 'bar',
    marker: {color:'#20c997'}
  }], {margin:{t:10,l:150}});
}

// CHOROPLETH GEO MAP (uses GeoJSON in static/geo)
if (map_points && map_points.length) {
  // Build mapping from region -> numeric risk
  const regionToValue = {};
  map_points.forEach(p => { regionToValue[p.region] = p.numeric; });

  fetch("{{ geojson_url }}")
    .then(r => {
      if (!r.ok) throw new Error("GeoJSON not found");
      return r.json();
    })
    .then(geojson => {
      // locations must match GeoJSON feature property, we'll use properties.region
      const locations = Object.keys(regionToValue);
      const z = locations.map(loc => regionToValue[loc] ?? 0);

      const data = [{
        type: 'choropleth',
        geojson: geojson,
        locations: locations,            // array of region names
        z: z,                            // numeric risk values
        featureidkey: 'properties.region',
        colorscale: [[0,'#28a745'],[0.5,'#ff922b'],[1,'#dc3545']],
        zmin: 0,
        zmax: 2,
        marker: {line: {width: 0.5, color: '#fff'}},
        hovertemplate: '<b>%{location}</b><br>Risk: %{z}<extra></extra>'
      }];

      const layout = {
        geo: {
          projection: {type: 'mercator'},
          fitbounds: "locations",
          showland: true,
          landcolor: "#f7f9fb",
          showcountries: false
        },
        margin: {t:0,b:0,l:0,r:0}
      };

      Plotly.newPlot('geoMap', data, layout, {displayModeBar:false});
    })
    .catch(err => {
      document.getElementById('geoMap').innerHTML = "<div class='text-center p-5'>GeoJSON not found or failed to load.</div>";
      console.error(err);
    });
}
</script>
</body>
</html>
"""

# ---------- ROUTES ----------
@app.route("/")
def historical():
    q = request.args.get("q", "")
    df = load_csv(HISTORICAL_CSV)
    if df is None:
        return render_template_string(TEMPLATE, data_available=False, page="historical", q=q, model_info=model_info(), geojson_url=GEOJSON_PATH_STATIC)
    df = filter_df(df, q)
    pie = get_pie_data(df)
    bar = get_bar_data(df)
    map_points = get_map_points(df)
    table_html = df.head(200).to_html(classes="table table-striped table-sm", index=False)
    return render_template_string(TEMPLATE, data_available=True, page="historical", q=q,
                                  model_info=model_info(), table=table_html,
                                  pie_json=json.dumps(pie), bar_json=json.dumps(bar),
                                  map_json=json.dumps(map_points), geojson_url=GEOJSON_PATH_STATIC)

@app.route("/future")
def future():
    q = request.args.get("q", "")
    df = load_csv(FUTURE_CSV)
    if df is None:
        return render_template_string(TEMPLATE, data_available=False, page="future", q=q, model_info=model_info(), geojson_url=GEOJSON_PATH_STATIC)
    df = filter_df(df, q)
    pie = get_pie_data(df)
    bar = get_bar_data(df)
    map_points = get_map_points(df)
    table_html = df.head(200).to_html(classes="table table-striped table-sm", index=False)
    return render_template_string(TEMPLATE, data_available=True, page="future", q=q,
                                  model_info=model_info(), table=table_html,
                                  pie_json=json.dumps(pie), bar_json=json.dumps(bar),
                                  map_json=json.dumps(map_points), geojson_url=GEOJSON_PATH_STATIC)

@app.route("/map/historical")
def map_historical():
    q = request.args.get("q", "")
    df = load_csv(HISTORICAL_CSV)
    if df is None:
        return render_template_string(TEMPLATE, data_available=False, page="map_hist", q=q, model_info=model_info(), geojson_url=GEOJSON_PATH_STATIC)
    df = filter_df(df, q)
    pie = get_pie_data(df)
    bar = get_bar_data(df)
    map_points = get_map_points(df)
    table_html = df.head(200).to_html(classes="table table-striped table-sm", index=False)
    return render_template_string(TEMPLATE, data_available=True, page="map_hist", q=q,
                                  model_info=model_info(), table=table_html,
                                  pie_json=json.dumps(pie), bar_json=json.dumps(bar),
                                  map_json=json.dumps(map_points), geojson_url=GEOJSON_PATH_STATIC)

@app.route("/map/future")
def map_future():
    q = request.args.get("q", "")
    df = load_csv(FUTURE_CSV)
    if df is None:
        return render_template_string(TEMPLATE, data_available=False, page="map_future", q=q, model_info=model_info(), geojson_url=GEOJSON_PATH_STATIC)
    df = filter_df(df, q)
    pie = get_pie_data(df)
    bar = get_bar_data(df)
    map_points = get_map_points(df)
    table_html = df.head(200).to_html(classes="table table-striped table-sm", index=False)
    return render_template_string(TEMPLATE, data_available=True, page="map_future", q=q,
                                  model_info=model_info(), table=table_html,
                                  pie_json=json.dumps(pie), bar_json=json.dumps(bar),
                                  map_json=json.dumps(map_points), geojson_url=GEOJSON_PATH_STATIC)

@app.route("/download/<which>")
def download(which):
    path = FUTURE_CSV if which == "future" else HISTORICAL_CSV
    if not os.path.exists(path):
        return "File not found", 404
    return send_file(path, as_attachment=True)

# ---------- MAIN ----------
if __name__ == "__main__":
    app.run(debug=True)
