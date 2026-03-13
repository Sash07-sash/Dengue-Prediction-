# generate_synthetic_data.py
"""
Generate synthetic dengue risk data with correlated variables.
"""

import numpy as np
import pandas as pd
import os

os.makedirs("data", exist_ok=True)
outfile = "data/synthetic_zones.csv"

np.random.seed(42)
num_zones = 200  # more data = better model

# Base coordinates (Coimbatore)
center_lat, center_lon = 11.0168, 76.9558

# Generate coordinates (simulate districts)
lat = center_lat + np.random.uniform(-0.05, 0.05, num_zones)
lon = center_lon + np.random.uniform(-0.05, 0.05, num_zones)

# Generate correlated weather features
rainfall = np.random.gamma(shape=3, scale=20, size=num_zones)  # skewed
humidity = np.clip(40 + 0.6 * rainfall + np.random.normal(0, 5, num_zones), 55, 95)
temperature = np.clip(35 - 0.05 * rainfall + np.random.normal(0, 1.5, num_zones), 22, 35)

# Population & sanitation
population_density = np.random.randint(3000, 35000, size=num_zones)
sanitation_score = np.clip(10 - (population_density / 35000 * 5) - np.random.uniform(0, 2, num_zones), 0, 10)

# Risk formula (more interpretable + smooth)
base_risk = (
    0.3 * (rainfall / rainfall.max()) +
    0.3 * (humidity / 100) +
    0.2 * (population_density / 35000) +
    0.2 * (1 - sanitation_score / 10)
)

# Convert base_risk → cases (nonlinear scale)
dengue_cases = np.round(np.exp(base_risk * 2) + np.random.normal(0, 2, num_zones)).astype(int)
dengue_cases = np.clip(dengue_cases, 0, None)

# Save DataFrame
df = pd.DataFrame({
    "zone": [f"Zone_{i+1}" for i in range(num_zones)],
    "lat": lat,
    "lon": lon,
    "rainfall_mm": rainfall,
    "humidity": humidity,
    "temperature_c": temperature,
    "population_density": population_density,
    "sanitation_score": sanitation_score,
    "dengue_cases": dengue_cases
})

df.to_csv(outfile, index=False)
print(f"✅ Synthetic dataset written to {outfile}")
print(df.head(10))
