## Dengue AI – Run Checklist (Windows)

Follow these steps in order.

### 1. Prepare data + model (inside `Sash/Dengue`)

Open a terminal in:

```bash
cd "d:\Hackathon\Dengue AI\Sash\Dengue"
```

Then run:

```bash
python generate_data.py          # if data/mock_zones.csv or syn data not created
python train_model.py            # creates models/rf_model.joblib and data/syn_zone_with_predictions.csv
python predict_future.py         # creates data/future_predictions.csv
```

Make sure these files exist afterwards:

- `d:\Hackathon\Dengue AI\Sash\Dengue\models\rf_model.joblib`
- `d:\Hackathon\Dengue AI\Sash\Dengue\data\syn_zone_with_predictions.csv`
- `d:\Hackathon\Dengue AI\Sash\Dengue\data\future_predictions.csv`

### 2. Start the Flask backend

In a **new terminal**, from the project root:

```bash
cd "d:\Hackathon\Dengue AI\backend"
pip install -r requirements.txt
python app.py
```

The API will run at `http://localhost:5000`.

> If you see “file or directory not exists”, double‑check:
> - You are running `python app.py` from `d:\Hackathon\Dengue AI\backend`
> - The files listed in step 1 exist in `Sash\Dengue\data` and `Sash\Dengue\models`

### 3. Configure and start the frontend

In the project root (`d:\Hackathon\Dengue AI`), create `.env.local` with:

```bash
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Then run:

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser. The dashboard will use:

- `/historical` → syn_zone_with_predictions.csv
- `/future` → future_predictions.csv
- `/geojson` → coimbatore_regions.geojson with model risk per region

