
# backend/App/DietPlanner/model_loader.py

from pathlib import Path
import joblib
import numpy as np
import pandas as pd


BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"

CSV_PATH = DATA_DIR / "nutrisphere_optimizer_ready_full.csv"
MODEL_PATH = DATA_DIR / "nutrisphere_kmeans_4.joblib"

NUTRIENT_COLUMNS = [
    "Calories (kcal)",
    "Protein (g)",
    "Carbohydrates (g)",
    "Fats (g)",
    "Free Sugar (g)",
    "Fibre (g)",
    "Sodium (mg)"
]


def load_model():
    if not MODEL_PATH.exists():
        raise FileNotFoundError(
            f"K-Means model not found: {MODEL_PATH}"
        )

    model_data = joblib.load(MODEL_PATH)

    required_keys = [
        "features",
        "imputer",
        "scaler",
        "centers"
    ]

    for key in required_keys:
        if key not in model_data:
            raise ValueError(
                f"Invalid K-Means model. Missing key: {key}"
            )

    return model_data


def load_food_database():
    if not CSV_PATH.exists():
        raise FileNotFoundError(
            f"Food database not found: {CSV_PATH}"
        )

    df = pd.read_csv(CSV_PATH)

    df.columns = df.columns.str.strip()

    required_columns = [
        "Dish Name",
        "Food Role",
        "Optimizer Eligible",
        "Minimum Portion (g)",
        "Maximum Portion (g)",
        *NUTRIENT_COLUMNS
    ]

    missing = [
        column for column in required_columns
        if column not in df.columns
    ]

    if missing:
        raise ValueError(
            f"Missing CSV columns: {missing}"
        )

    # Convert nutrient columns to numeric values.
    for column in NUTRIENT_COLUMNS:
        df[column] = pd.to_numeric(
            df[column], errors="coerce"
        )

    df["Minimum Portion (g)"] = pd.to_numeric(
        df["Minimum Portion (g)"], errors="coerce"
    )

    df["Maximum Portion (g)"] = pd.to_numeric(
        df["Maximum Portion (g)"], errors="coerce"
    )

    # Remove incomplete nutrition records.
    df = df.dropna(
        subset=NUTRIENT_COLUMNS
    ).copy()

    # Use only optimizer-eligible foods.
    eligible = (
        df["Optimizer Eligible"]
        .astype(str)
        .str.strip()
        .str.lower()
        .isin(["true", "yes", "1"])
    )

    df = df[eligible].copy()

    # Validate portion limits.
    df = df[
        (df["Minimum Portion (g)"] > 0)
        & (
            df["Maximum Portion (g)"]
            >= df["Minimum Portion (g)"]
        )
    ].copy()

    if df.empty:
        raise ValueError(
            "No eligible food records found in CSV."
        )

    return df.reset_index(drop=True)


def assign_food_clusters(df, model_data):
    features = model_data["features"]

    missing = [
        feature for feature in features
        if feature not in df.columns
    ]

    if missing:
        raise ValueError(
            f"Model features missing from CSV: {missing}"
        )

    X = df[features].apply(
        pd.to_numeric,
        errors="coerce"
    )

    X = model_data["imputer"].transform(X)

    if model_data.get("log_transform", False):
        if np.any(X < 0):
            raise ValueError(
                "Negative values found before log1p transformation."
            )
        X = np.log1p(X)

    X = model_data["scaler"].transform(X)

    centers = np.asarray(
        model_data["centers"],
        dtype=np.float64
    )

    distances = np.linalg.norm(
        X[:, None, :] - centers[None, :, :],
        axis=2
    )

    df = df.copy()

    df["Cluster"] = np.argmin(
        distances, axis=1
    )

    df["Cluster Distance"] = np.min(
        distances, axis=1
    )

    return df


# Load once when the application imports this module.
MODEL_DATA = load_model()

FOOD_DATABASE = assign_food_clusters(
    load_food_database(),
    MODEL_DATA
)


def get_food_database():
    return FOOD_DATABASE.copy()


def get_model_information():
    return {
        "model": "K-Means",
        "clusters": int(
            MODEL_DATA.get(
                "n_clusters",
                len(MODEL_DATA["centers"])
            )
        ),
        "food_count": len(FOOD_DATABASE),
        "features": MODEL_DATA["features"]
    }
