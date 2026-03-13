# train_model.py
"""
Trains a Random Forest model to classify dengue risk zones
based on environmental and demographic factors.
Saves both the model and predictions for visualization.
"""

import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score
import joblib
import os

# --- 1️⃣ Ensure folders exist ---
os.makedirs("models", exist_ok=True)
os.makedirs("data", exist_ok=True)

# --- 2️⃣ Load the cleaned dataset ---
data_path = "data/syn_zone.csv"
print(f"📂 Loading dataset: {data_path}")
df = pd.read_csv(data_path)
print("✅ Data loaded successfully!\n")

# --- 3️⃣ Create risk labels based on dengue cases ---
def label_from_cases(cases):
    if cases <= 2:
        return 0   # Low risk
    elif cases <= 8:
        return 1   # Medium risk
    else:
        return 2   # High risk

df["risk_label"] = df["dengue_cases"].apply(label_from_cases)

# --- 4️⃣ Select features and target ---
feature_cols = [
    "rainfall_mm",
    "humidity",
    "temperature_c",
    "population_density",
    "sanitation_score"
]

X = df[feature_cols]
y = df["risk_label"]

# --- 5️⃣ Train/test split ---
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=42, stratify=y
)

# --- 6️⃣ Train Random Forest model ---
model = RandomForestClassifier(
    n_estimators=150,
    random_state=42,
    n_jobs=-1
)
model.fit(X_train, y_train)

# --- 7️⃣ Evaluate model ---
y_pred = model.predict(X_test)
acc = accuracy_score(y_test, y_pred)
print(f"🎯 Model Accuracy: {acc:.3f}\n")
print("📊 Classification Report:\n")
print(classification_report(y_test, y_pred, target_names=["Low", "Medium", "High"]))

# --- 8️⃣ Save trained model and feature metadata ---
model_path = "models/rf_model.joblib"
joblib.dump({"model": model, "features": feature_cols}, model_path)
print(f"✅ Model saved to: {model_path}\n")

# --- 9️⃣ Generate predictions for visualization ---
df_pred = df.copy()
df_pred["predicted_risk"] = model.predict(df[feature_cols])

pred_path = "data/syn_zone_with_predictions.csv"
df_pred.to_csv(pred_path, index=False)
print(f"✅ Predictions saved to: {pred_path}\n")

# --- 🔚 Done ---
print("🚀 Next Steps:")
print("  ▶ python web_app.py → to launch your dashboard\n")
