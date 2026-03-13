# app.py
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import classification_report, accuracy_score
import joblib
import os

# make sure folders exist
os.makedirs("models", exist_ok=True)
os.makedirs("data", exist_ok=True)

# load dataset
df = pd.read_csv("data/mock_zones.csv")

# Create a risk label from dengue_cases (0=low,1=medium,2=high)
def label_from_cases(cases):
    if cases <= 2:
        return 0
    elif cases <= 8:
        return 1
    else:
        return 2

# match train_model.py column naming
df["predicted_label"] = df["dengue_cases"].apply(label_from_cases)

# features
feature_cols = ["rainfall_mm", "humidity", "temperature_c", "population_density", "sanitation_score"]
X = df[feature_cols]
y = df["predicted_label"]

# train/test split (same fix as train_model.py)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.3, random_state=42, stratify=y
)

# RandomForest model
model = RandomForestClassifier(n_estimators=150, random_state=42)
model.fit(X_train, y_train)

# evaluation
y_pred = model.predict(X_test)
print("✅ Accuracy:", accuracy_score(y_test, y_pred))
print(classification_report(y_test, y_pred, target_names=["low", "medium", "high"]))

# save model + features
joblib.dump({"model": model, "features": feature_cols}, "models/rf_model.joblib")
print("✅ Saved model to models/rf_model.joblib")

# save predictions CSV
df_pred = df.copy()
df_pred["predicted_risk"] = model.predict(df[feature_cols])
df_pred.to_csv("data/mock_zones_with_predictions.csv", index=False)
print("✅ Wrote data/mock_zones_with_predictions.csv")
