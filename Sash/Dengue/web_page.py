# web_app.py
"""
Flask dashboard for dengue risk analytics:
- Historical Predictions (from trained data)
- Future Predictions (from forecasted weather)
Includes Plotly charts for visual insights.
"""

from flask import Flask, render_template_string, send_file
import pandas as pd
import joblib, os, json

app = Flask(__name__)

# ---------------- PATHS ----------------
HISTORICAL_CSV = "data/syn_zone_with_predictions.csv"
FUTURE_CSV = "data/future_predictions.csv"
MODEL_PATH = "models/rf_model.joblib"

# ---------------- HTML TEMPLATE ----------------
TEMPLATE = """
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Dengue Risk Dashboard</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet">
  <script src="https://cdn.plot.ly/plotly-latest.min.js"></script>
  <style>
    body { background-color: #f8f9fa; padding-top: 1rem; }
    .card { border-radius: 1rem; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .nav-pills .nav-link.active { background-color: #198754; }
    .chart-box { height: 350px; }
  </style>
</head>
<body class="container">
  <h1 class="my-3 text-center">🌍 Coimbatore Dengue Risk Analytics</h1>

  <ul class="nav nav-pills justify-content-center mb-4">
    <li class="nav-item"><a class="nav-link {{ 'active' if page=='historical' else '' }}" href="/">Historical Predictions</a></li>
    <li class="nav-item"><a class="nav-link {{ 'active' if page=='future' else '' }}" href="/future">Future Forecast</a></li>
  </ul>

  {% if not data_available %}
  <div class="alert alert-warning text-center">⚠️ No data available. Please run the prediction scripts first.</div>
  {% else %}
  
  <div class="row g-3 mb-4">
    <div class="col-md-6">
      <div class="card p-3">
        <h5 class="text-center">Risk Distribution</h5>
        <div id="pieChart" class="chart-box"></div>
      </div>
    </div>
    <div class="col-md-6">
      <div class="card p-3">
        <h5 class="text-center">Risk Levels by Region</h5>
        <div id="barChart" class="chart-box"></div>
      </div>
    </div>
  </div>

  <div class="card p-3">
    <h5>Data Table</h5>
    <div style="max-height: 400px; overflow-y:auto;">
      {{ table|safe }}
    </div>
  </div>
  {% endif %}

  <footer class="text-center text-muted mt-4 mb-5">
    <small>Created by Satheesh • Powered by Flask + Plotly</small>
  </footer>

  <script>
    const pieData = {{ pie_data | safe }};
    const barData = {{ bar_data | safe }};

    if (pieData) {
      Plotly.newPlot('pieChart', [{
        values: pieData.values,
        labels: pieData.labels,
        type: 'pie',
        textinfo: 'label+percent',
        marker: { colors: ['#6c757d','#ffc107','#dc3545'] }
      }], {margin:{t:20}});
    }

    if (barData) {
      Plotly.newPlot('barChart', [{
        x: barData.x,
        y: barData.y,
        type: 'bar',
        marker: {color: '#198754'}
      }], {margin:{t:20}, xaxis:{title:'Region'}, yaxis:{title:'Average Risk Level (0=Low,2=High)'}});
    }
  </script>
</body>
</html>
"""

# ---------------- HELPER FUNCTIONS ----------------
def load_data(path):
    if not os.path.exists(path):
        return None
    df = pd.read_csv(path)
    if "predicted_risk" in df.columns and df["predicted_risk"].dtype.kind in "iuf":
        df["predicted_risk_label"] = df["predicted_risk"].map({0:"Low",1:"Medium",2:"High"})
    return df

def get_plot_data(df):
    # Pie chart
    counts = df["predicted_risk_label"].value_counts()
    pie_data = {
        "labels": counts.index.tolist(),
        "values": counts.values.tolist()
    }

    # Bar chart (average risk score per region)
    if "region" in df.columns:
        bar_df = df.groupby("region")["predicted_risk"].mean().sort_values()
        bar_data = {"x": bar_df.index.tolist(), "y": bar_df.values.tolist()}
    else:
        bar_data = {"x": [], "y": []}
    return pie_data, bar_data

# ---------------- ROUTES ----------------
@app.route("/")
def historical():
    df = load_data(HISTORICAL_CSV)
    if df is None:
        return render_template_string(TEMPLATE, data_available=False, page="historical")

    pie_data, bar_data = get_plot_data(df)
    table_html = df.head(50).to_html(classes="table table-striped table-sm", index=False)
    return render_template_string(
        TEMPLATE, 
        table=table_html,
        pie_data=json.dumps(pie_data),
        bar_data=json.dumps(bar_data),
        page="historical",
        data_available=True
    )

@app.route("/future")
def future():
    df = load_data(FUTURE_CSV)
    if df is None:
        return render_template_string(TEMPLATE, data_available=False, page="future")

    pie_data, bar_data = get_plot_data(df)
    table_html = df.head(50).to_html(classes="table table-striped table-sm", index=False)
    return render_template_string(
        TEMPLATE, 
        table=table_html,
        pie_data=json.dumps(pie_data),
        bar_data=json.dumps(bar_data),
        page="future",
        data_available=True
    )

@app.route("/download/<which>")
def download(which):
    if which == "future":
        path = FUTURE_CSV
    else:
        path = HISTORICAL_CSV
    if not os.path.exists(path):
        return "File not found", 404
    return send_file(path, as_attachment=True)

# ---------------- MAIN ----------------
if __name__ == "__main__":
    app.run(debug=True)
