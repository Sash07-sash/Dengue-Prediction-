# AI-Powered Dengue Risk Prediction & Analytics – Coimbatore

A modern, full-stack web dashboard for dengue risk intelligence: early outbreak detection, interactive maps, and ML-based forecasting.

## Tech Stack

- **Frontend:** Next.js 14 (App Router), React, TypeScript
- **Styling:** Tailwind CSS (glassmorphism, custom theme)
- **Charts:** Recharts
- **Maps:** Leaflet + GeoJSON choropleth
- **Animations:** Framer Motion
- **Backend:** Ready to connect to Flask API

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Backend & ML integration

The UI is **frontend-only**; with no API it uses **random mock data**. To use your own ML model:

1. Run the Flask backend in `backend/` (see [INTEGRATION.md](INTEGRATION.md)).
2. In `backend/model_loader.py`: load your model and implement `predict_risk(records)`.
3. In `backend/app.py`: replace `_get_input_records()` with your real data (CSV/DB).
4. Set `NEXT_PUBLIC_API_URL=http://localhost:5000` and run the frontend.

Full steps and expected JSON shape: **[INTEGRATION.md](INTEGRATION.md)**.

## Connecting to Flask API

Set the API base URL:

```bash
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Expected endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/historical` | Historical risk data (JSON array) |
| GET | `/future` | Forecast risk data (JSON array) |
| GET | `/geojson` | GeoJSON FeatureCollection for Coimbatore |
| GET | `/download/historical` | CSV download (historical) |
| GET | `/download/future` | CSV download (forecast) |

**Data shape (per record):**

- `region`, `rainfall_mm`, `humidity`, `temperature_c`, `population_density`, `sanitation_score`
- `predicted_risk` (0=Low, 1=Medium, 2=High)
- `predicted_risk_label` ("Low" | "Medium" | "High")

If the API is not available, the app uses **mock data** so you can demo without a backend.

## Project Structure

```
src/
  app/          # Pages: /, /dashboard, /forecast, /model
  components/   # Navbar, Footer, ChoroplethMap, DataTable, etc.
  contexts/     # Theme (dark/light)
  hooks/        # useHistorical, useFuture, useGeoJson
  lib/          # api.ts, mockData.ts
```

## Features

- **Landing:** Hero with animated stats, About, Features, particles background
- **Dashboard:** KPI cards, pie/bar/line charts, choropleth map, searchable/sortable table, CSV download
- **Future Forecast:** Predicted risk, high-risk alerts with glow, map, table
- **Model Info:** Random Forest explanation, metrics (Accuracy, Precision, Recall, F1), decision tree concept
- Dark/Light mode, responsive layout, loading and error states

## Build

```bash
npm run build
npm start
```

---

Built for hackathon & portfolio. Data used for demonstration.
