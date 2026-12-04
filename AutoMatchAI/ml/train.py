"""Train and evaluate distance-weighted KNN on the uploaded Indian car catalogue."""
import argparse
import hashlib
import json
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import StandardScaler

ROOT = Path(__file__).resolve().parents[1]
RATES = {"Petrol": 100, "Diesel": 90, "CNG": 78, "EV": 8}
EV_KWH_PER_KM = 0.16
K = 15
FEATURES = ["price_lakh", "Seating_Capacity", "energy_per_km"]
REQUIRED = ["Car_ID", "Brand", "Model", "Year", "Fuel_Type", "Transmission", "Price",
            "Mileage", "Engine_CC", "Seating_Capacity", "Service_Cost"]

def write_json(name, obj):
    (ROOT / "lib" / name).write_text(json.dumps(obj, separators=(",", ":"), allow_nan=False))

def fit_catalogue(df):
    scaler = StandardScaler().fit(df[FEATURES])
    vectors = scaler.transform(df[FEATURES])
    classifier = KNeighborsClassifier(n_neighbors=min(K, len(df)), weights="distance", algorithm="brute")
    classifier.fit(vectors, df["label"])
    return scaler, classifier, vectors

def train(path):
    data = pd.read_csv(path)
    missing = set(REQUIRED) - set(data)
    if missing:
        raise ValueError(f"Required columns missing: {missing}")
    df = data[REQUIRED].copy().reset_index(drop=True)
    if df.isna().any().any() or df.Car_ID.duplicated().any():
        raise ValueError("Rows require complete features and unique Car_ID values.")
    df["Fuel_Type"] = df.Fuel_Type.replace({"Electric": "EV"})
    if not df.Fuel_Type.isin(RATES).all() or not df.Transmission.isin(["Automatic", "Manual"]).all():
        raise ValueError("Unexpected fuel or transmission label.")
    numeric = df[["Price", "Mileage", "Seating_Capacity", "Year", "Car_ID"]].to_numpy(dtype=float)
    if not np.isfinite(numeric).all() or (numeric <= 0).any():
        raise ValueError("Price, mileage, seats, year and row ID must be positive and finite.")
    df["label"] = df.Brand.str.strip() + " " + df.Model.str.strip()
    df["price_lakh"] = df.Price / 100000
    df["energy_per_km"] = df.Fuel_Type.map(RATES) / df.Mileage
    df.loc[df.Fuel_Type == "EV", "energy_per_km"] = RATES["EV"] * EV_KWH_PER_KM

    # Known-model classification, with train-only scaling and untouched test records.
    train_rows, test_rows = train_test_split(df, test_size=0.2, random_state=42, stratify=df.label)
    scaler, knn, _ = fit_catalogue(train_rows)
    predictions = knn.predict(scaler.transform(test_rows[FEATURES]))
    correct = int((predictions == test_rows.label).sum())
    baseline = float((test_rows.label == train_rows.label.mode()[0]).mean())

    scaler, knn, vectors = fit_catalogue(df)
    names = knn.classes_.tolist()
    label_ids = dict(zip(names, range(len(names))))
    # KNN is instance-based: fitted samples, labels, scaler and k specify the serving model.
    records = [[label_ids[row.label], row.Car_ID, row.Year, row.Fuel_Type, row.Transmission,
                row.Seating_Capacity, row.price_lakh, round(row.energy_per_km, 8),
                *vec.round(9).tolist()] for row, vec in zip(df.itertuples(), vectors)]
    write_json("catalogue.json", {"names": names, "records": records})
    write_json("model.json", dict(source=path.name, sha256=hashlib.sha256(path.read_bytes()).hexdigest(),
        rows=len(df), models=len(names), brands=df.Brand.nunique(), features=FEATURES, rates=RATES,
        evKwhPerKm=EV_KWH_PER_KM, k=knn.n_neighbors, mean=scaler.mean_.tolist(), scale=scaler.scale_.tolist(),
        trainingRows=len(train_rows), testRows=len(test_rows), correct=correct,
        accuracy=correct/len(test_rows), baseline=baseline, yearMin=int(df.Year.min()), yearMax=int(df.Year.max())))
    print(f"{len(df)} records, {len(names)} models. Held-out name prediction: {correct}/{len(test_rows)}. Majority baseline: {baseline:.2%}.")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("csv", type=Path)
    train(parser.parse_args().csv)
