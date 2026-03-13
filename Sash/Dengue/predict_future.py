# predict_future.py
"""
Predicts future dengue risk based on upcoming environmental data
using the trained Random Forest model.
"""

import pandas as pd
import joblib
import os

# --- 1️⃣ Load trained model ---
model_path = "models/rf_model.joblib"
if not os.path.exists(model_path):
    raise FileNotFoundError("❌ Trained model not found! Run `python train_model.py` first.")

data = joblib.load(model_path)
model = data["model"]
features = data["features"]
print("✅ Model loaded successfully!\n")

# --- 2️⃣ Load future environmental data ---
# You must prepare a new CSV file with the same feature columns used in training.
# Example: data/future_weather.csv
future_path = "data/future_weather_coimbatore_regions.csv"
if not os.path.exists(future_path):
    raise FileNotFoundError(
        f"❌ Missing {future_path}\n"
        "👉 Create this CSV with columns: rainfall_mm, humidity, temperature_c, population_density, sanitation_score"
    )

future_df = pd.read_csv(future_path)
print(f"✅ Loaded future input data from {future_path}")
print(future_df.head(), "\n")

# --- 3️⃣ Make predictions ---
future_df["predicted_risk"] = model.predict(future_df[features])

# Map numeric risk → label
future_df["predicted_risk_label"] = future_df["predicted_risk"].map({0:"Low",1:"Medium",2:"High"})

# --- 4️⃣ Save predictions ---
output_path = "data/future_predictions.csv"
future_df.to_csv(output_path, index=False)
print(f"✅ Future dengue risk predictions saved to: {output_path}\n")

print("🔍 Preview:")
print(future_df.head())

print("\n🚀 Next Step:")
print("  ▶ Run `python web_app.py` to view your future predictions dashboard.")
