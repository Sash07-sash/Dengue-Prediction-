# syn_data.py
"""
Loads your dengue dataset (CSV), cleans column names,
shows summary statistics, and saves a standardized version
for model training and dashboard usage.
"""

import pandas as pd
import os

# --- 1️⃣ Ensure 'data' folder exists ---
os.makedirs("data", exist_ok=True)

# --- 2️⃣ Define file paths ---
input_csv_path = "data/coimbatore_dengue_case.csv"   # Input file
output_csv_path = "data/syn_zone.csv"                # Output file

# --- 3️⃣ Load dataset ---
print(f"📂 Loading dataset: {input_csv_path}")
try:
    df = pd.read_csv(input_csv_path)
    print("✅ CSV file loaded successfully!\n")
except FileNotFoundError:
    raise FileNotFoundError(
        f"❌ CSV file not found at {input_csv_path}\n"
        "👉 Make sure 'coimbatore_dengue_case.csv' is inside the 'data/' folder."
    )

# --- 4️⃣ Clean column names ---
print("🧹 Cleaning column names...\n")
df.columns = (
    df.columns.str.strip()        # remove spaces
              .str.lower()        # convert to lowercase
              .str.replace(' ', '_')
              .str.replace(r'[^\w\s]', '', regex=True)
)
print("✅ Columns standardized!\n")
print("📋 Columns:", list(df.columns), "\n")

# --- 5️⃣ Show preview and stats ---
print("🔍 First 10 rows of data:\n")
print(df.head(10), "\n")

print("📊 Dataset summary:\n")
print(df.describe(include='all'), "\n")

# --- 6️⃣ Save to standardized CSV ---
df.to_csv(output_csv_path, index=False)
print("✅ Dataset cleaned and saved successfully!")
print(f"📁 CSV saved to: {output_csv_path}\n")

# --- 7️⃣ Next steps ---
print("🚀 Next steps:")
print("  ▶ python train_model.py   → to train the Random Forest model")
print("  ▶ python web_app.py       → to launch the dashboard\n")

input("Press Enter to exit...")  # Keeps window open after run
