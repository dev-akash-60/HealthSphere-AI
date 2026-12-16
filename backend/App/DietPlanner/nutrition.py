
# ============================================================
# NUTRISPHERE AI | NUTRITION CALCULATIONS
# HealthSphere AI
# ============================================================

def calculate_bmi(weight: float, height: float) -> dict:
    """Calculate BMI. Weight in kg, height in cm."""

    if weight <= 0 or height <= 0:
        raise ValueError("Weight and height must be positive.")

    height_m = height / 100
    bmi = weight / (height_m ** 2)

    if bmi < 18.5:
        category = "Underweight"
    elif bmi < 25:
        category = "Normal weight"
    elif bmi < 30:
        category = "Overweight"
    else:
        category = "Obesity"

    return {
        "bmi": round(bmi, 2),
        "category": category
    }


def calculate_bmr(
    weight: float,
    height: float,
    age: int,
    gender: str
) -> float:
    """Mifflin-St Jeor estimate of basal metabolic rate."""

    if weight <= 0 or height <= 0 or age <= 0:
        raise ValueError("Age, weight and height must be positive.")

    gender = gender.lower().strip()

    if gender == "male":
        bmr = (10 * weight) + (6.25 * height) - (5 * age) + 5
    elif gender == "female":
        bmr = (10 * weight) + (6.25 * height) - (5 * age) - 161
    else:
        raise ValueError("Gender must be male or female for this equation.")

    return round(bmr, 2)


def calculate_tdee(bmr: float, activity_level: str) -> float:
    """Estimate total daily energy expenditure."""

    activity_factors = {
        "sedentary": 1.2,
        "light": 1.375,
        "moderate": 1.55,
        "active": 1.725,
        "very_active": 1.9
    }

    activity_level = activity_level.lower().strip()

    if activity_level not in activity_factors:
        raise ValueError("Invalid activity level.")

    return round(bmr * activity_factors[activity_level], 2)


def calculate_daily_calories(tdee: float, goal: str) -> float:
    """
    Estimate daily calories using a configurable fixed adjustment.
    These are general estimates, not medical prescriptions.
    """

    adjustments = {
        "weight_loss": -300,
        "weight_gain": 300,
        "maintain": 0
    }

    goal = goal.lower().strip()

    if goal not in adjustments:
        raise ValueError("Invalid fitness goal.")

    calories = tdee + adjustments[goal]

    if calories <= 0:
        raise ValueError("Calculated calorie target is invalid.")

    return round(calories, 2)


def calculate_macro_targets(
    daily_calories: float,
    protein_ratio: float = 0.20,
    carb_ratio: float = 0.50,
    fat_ratio: float = 0.30
) -> dict:
    """
    Calculate estimated macro targets.

    Default energy distribution:
    Protein 20%, Carbohydrates 50%, Fat 30%.
    These ratios are configurable assumptions, not clinical prescriptions.
    """

    if daily_calories <= 0:
        raise ValueError("Daily calories must be positive.")

    ratios = [protein_ratio, carb_ratio, fat_ratio]

    if any(ratio < 0 or ratio > 1 for ratio in ratios):
        raise ValueError("Macro ratios must be between 0 and 1.")

    if abs(sum(ratios) - 1.0) > 0.001:
        raise ValueError("Macro ratios must add up to 1.0.")

    protein_g = (daily_calories * protein_ratio) / 4
    carbohydrates_g = (daily_calories * carb_ratio) / 4
    fat_g = (daily_calories * fat_ratio) / 9

    return {
        "calories_kcal": round(daily_calories, 2),
        "protein_g": round(protein_g, 2),
        "carbohydrates_g": round(carbohydrates_g, 2),
        "fat_g": round(fat_g, 2),
        "distribution": {
            "protein_percent": round(protein_ratio * 100, 1),
            "carbohydrates_percent": round(carb_ratio * 100, 1),
            "fat_percent": round(fat_ratio * 100, 1)
        }
    }


def calculate_meal_targets(daily_targets: dict) -> dict:
    """
    Divide daily targets across meals.
    Shares are configurable prototype defaults.
    """

    meal_shares = {
        "breakfast": 0.25,
        "lunch": 0.35,
        "snack": 0.10,
        "dinner": 0.30
    }

    result = {}

    for meal, share in meal_shares.items():
        result[meal] = {
            "calories_kcal": round(
                daily_targets["calories_kcal"] * share, 2
            ),
            "protein_g": round(
                daily_targets["protein_g"] * share, 2
            ),
            "carbohydrates_g": round(
                daily_targets["carbohydrates_g"] * share, 2
            ),
            "fat_g": round(
                daily_targets["fat_g"] * share, 2
            )
        }

    return result
