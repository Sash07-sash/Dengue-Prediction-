# web_app.py
"""
Flask web app for visualizing dengue risk predictions.
Loads predictions from the new dataset generated after training.
"""

from flask import Flask, render_template_string, request, send_file, abort
import pandas as pd
import joblib
import os

app = Flask(__name__)

# --- Updated paths for your new setup ---
DATA_CSV = "data/syn_zone_with_predictions.csv"
MODEL_PATH = "models/rf_model.joblib"

# --- Simple HTML Template with Bootstrap styling ---
TEMPLATE = """
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Dengue Risk Dashboard</title>
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
    <style>
      body { padding-top: 1.5rem; background: #f9f9f9; }
      .table-wrap { max-height: 65vh; overflow-y: auto; }
      .card-sm { font-size: 0.95rem; }
      .badge-risk-low { background: #6c757d; }
      .badge-risk-medium { background: #ffc107; color: #000; }
      .badge-risk-high { background: #dc3545; }
    </style>
  </head>
  <body class="container">
    <h1 class="mb-3">🌍 Dengue Risk Dashboard</h1>

    <div class="row mb-3">
      <div class="col-md-4">
        <div class="card card-sm p-2">
          <strong>Loaded CSV:</strong> {{ csv_path }}<br>
          <strong>Rows:</strong> {{ rows }} • <strong>Cols:</strong> {{ cols }}
        </div>
      </div>
      <div class="col-md-8">
        <div class="card card-sm p-2">
          <strong>Model:</strong> {{ model_info }}<br>
          <a class="btn btn-sm btn-outline-primary mt-2" href="/download">⬇️ Download predictions CSV</a>
        </div>
      </div>
    </div>

    <div class="row mb-3">
      <div class="col-md-4">
        <div class="card p-3">
          <h5>Risk Summary</h5>
          <ul class="list-unstyled mb-0">
            <li><span class="badge badge-risk-low">Low</span> : {{ counts.low }}</li>
            <li><span class="badge badge-risk-medium">Medium</span> : {{ counts.medium }}</li>
            <li><span class="badge badge-risk-high">High</span> : {{ counts.high }}</li>
          </ul>
        </div>
      </div>
      <div class="col-md-8">
        <form method="get" class="mb-2">
          <div class="input-group">
            <input class="form-control" name="q" placeholder="Search zone (e.g. Zone_1) or filter risk (low/medium/high)" value="{{ q|default('') }}">
            <button class="btn btn-primary" type="submit">Search</button>
            <a class="btn btn-outline-secondary" href="/">Reset</a>
          </div>
        </form>
      </div>
    </div>

    <div class="table-wrap mb-4">
      {{ table|safe }}
    </div>

    <footer class="text-muted mb-5">
      <small>Click a zone name to view details. Run <code>python train_model.py</code> before launching if no CSV is found.</small>
    </footer>
  </body>
</html>
"""

DETAIL_TEMPLATE = """
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Zone: {{ zone }}</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
  </head>
  <body class="container py-3">
    <a href="/" class="btn btn-link">&larr; Back</a>
    <h2>Zone: {{ zone }}</h2>
    {% if row is not none %}
      <table class="table table-striped">
        <tbody>
          {% for k, v in row.items() %}
            <tr><th style="width:40%">{{ k }}</th><td>{{ v }}</td></tr>
          {% endfor %}
        </tbody>
      </table>
    {% else %}
      <div class="alert alert-warning">Zone not found.</div>
    {% endif %}
  </body>
</html>
"""

# --- Helper Functions ---
def load_predictions():
    if not os.path.exists(DATA_CSV):
        raise FileNotFoundError(f"CSV not found at {DATA_CSV}. Run your training script first.")
    return pd.read_csv(DATA_CSV)

def get_model_info():
    if os.path.exists(MODEL_PATH):
        try:
            data = joblib.load(MODEL_PATH)
            if isinstance(data, dict) and "model" in data:
                m = data["model"]
                n_estimators = getattr(m, "n_estimators", "N/A")
                return f"{os.path.basename(MODEL_PATH)} (est: {n_estimators})"
            return os.path.basename(MODEL_PATH)
        except Exception:
            return os.path.basename(MODEL_PATH)
    return "No model file found"

# --- Routes ---
@app.route("/")
def index():
    try:
        df = load_predictions()
    except FileNotFoundError as e:
        return f"<h3>Error</h3><p>{e}</p><p>Run <code>python train_model.py</code> to generate {DATA_CSV}.</p>"

    q = (request.args.get("q") or "").strip().lower()
    d = df.copy()

    # filter logic
    if q:
        if q in ("low", "medium", "high"):
            d = d[d["predicted_risk"].astype(str).str.contains(q, case=False) |
                  d["predicted_risk"].map({0:"low",1:"medium",2:"high"}).str.contains(q)]
        else:
            d = d[d.astype(str).apply(lambda row: row.str.lower().str.contains(q).any(), axis=1)]

    # map numeric risk to labels
    if d["predicted_risk"].dtype.kind in "iuf":
        d["predicted_risk"] = d["predicted_risk"].map({0:"low", 1:"medium", 2:"high"})

    # clickable zone
    if "zone" in d.columns:
        d["zone"] = d["zone"].apply(lambda z: f'<a href="/zone/{z}">{z}</a>')

    # HTML table
    table_html = d.to_html(classes="table table-hover table-sm", index=False, escape=False)

    # counts
    counts_raw = df["predicted_risk"].map({0:"low",1:"medium",2:"high"}) if df["predicted_risk"].dtype.kind in "iuf" else df["predicted_risk"]
    counts = {
        "low": int((counts_raw == "low").sum()),
        "medium": int((counts_raw == "medium").sum()),
        "high": int((counts_raw == "high").sum()),
    }

    return render_template_string(
        TEMPLATE,
        table=table_html,
        csv_path=DATA_CSV,
        rows=df.shape[0],
        cols=df.shape[1],
        model_info=get_model_info(),
        counts=counts,
        q=q
    )

@app.route("/zone/<zone>")
def zone_detail(zone):
    try:
        df = load_predictions()
    except FileNotFoundError as e:
        return f"<h3>Error</h3><p>{e}</p>"

    row = df[df["zone"].astype(str).str.lower() == zone.lower()]
    if row.empty:
        return render_template_string(DETAIL_TEMPLATE, zone=zone, row=None)

    row_dict = row.iloc[0].to_dict()
    if isinstance(row_dict.get("predicted_risk"), (int, float)):
        row_dict["predicted_risk"] = {0:"low",1:"medium",2:"high"}.get(int(row_dict["predicted_risk"]), row_dict["predicted_risk"])

    return render_template_string(DETAIL_TEMPLATE, zone=zone, row=row_dict)

@app.route("/download")
def download_csv():
    if not os.path.exists(DATA_CSV):
        abort(404, description="CSV not found.")
    return send_file(DATA_CSV, as_attachment=True, download_name=os.path.basename(DATA_CSV))

# --- Main entry point ---
if __name__ == "__main__":
    app.run(debug=True)
