# generate_data.py
"""
Generates mock dataset of city zones with features:
zone, lat, lon, rainfall_mm, humidity, temperature_c, population_density, sanitation_score, dengue_cases
"""
import random
import csv
import os

os.makedirs("data", exist_ok=True)
outfile = "data/mock_zones.csv"

# Center coords for Coimbatore approx
center_lat = 11.0168
center_lon = 76.9558

num_zones = 60

with open(outfile, "w", newline="") as f:
    writer = csv.writer(f)
    writer.writerow(["zone", "lat", "lon", "rainfall_mm", "humidity", "temperature_c", "population_density", "sanitation_score", "dengue_cases"])
    for i in range(num_zones):
        zone = f"Zone_{i+1}"
        # jitter around center within ~8 km (~0.07 degrees)
        lat = center_lat + random.uniform(-0.06, 0.06)
        lon = center_lon + random.uniform(-0.06, 0.06)
        # features (mock realistic-looking ranges)
        rainfall = round(random.gauss(50, 40) if random.random() < 0.5 else random.gauss(10, 8), 1)
        rainfall = max(0, rainfall)
        humidity = round(random.uniform(55, 95), 1)
        temp = round(random.uniform(24, 34), 1)
        pop_density = int(random.uniform(4000, 30000))  # people per km^2
        sanitation = round(random.uniform(0, 10), 1)  # lower is worse (0=very bad, 10=excellent)
        # dengue cases: dependent on features (simple heuristic)
        base_risk = (rainfall/50) * 0.4 + (humidity-60)/40 * 0.3 + (pop_density/30000)*0.2 + (1 - sanitation/10)*0.4
        # convert to cases with randomness
        dengue_cases = max(0, int(random.gauss(base_risk * 20, 6)))
        writer.writerow([zone, lat, lon, rainfall, humidity, temp, pop_density, sanitation, dengue_cases])

print(f"Mock dataset written to {outfile}")
