
# backend/App/DietPlanner/service.py

from .nutrition import (
    calculate_bmi,
    calculate_bmr,
    calculate_tdee,
    calculate_daily_calories,
    calculate_macro_targets,
    calculate_meal_targets
)

from .recommendation import get_diet_recommendations

from .meal_optimizer import generate_daily_meal_plan


def generate_nutrition_profile(data):
    weight = float(data["weight"])
    height = float(data["height"])
    age = int(data["age"])
    gender = data["gender"].lower()

    bmi_result = calculate_bmi(
        weight, height
    )

    bmr = calculate_bmr(
        weight, height, age, gender
    )

    tdee = calculate_tdee(
        bmr, data["activity_level"]
    )

    daily_calories = calculate_daily_calories(
        tdee, data["goal"]
    )

    macro_targets = calculate_macro_targets(
        daily_calories
    )

    meal_targets = calculate_meal_targets(
        macro_targets
    )

    recommendations = get_diet_recommendations(
        data["diet_type"],
        data["goal"]
    )

    return {
        "profile": {
            "age": age,
            "gender": gender,
            "height_cm": height,
            "weight_kg": weight,
            "activity_level": data["activity_level"],
            "goal": data["goal"],
            "diet_type": data["diet_type"]
        },

        "body_metrics": {
            "bmi": bmi_result["bmi"],
            "bmi_category": bmi_result["category"],
            "bmr": bmr,
            "tdee": tdee
        },

        "estimated_daily_calories": daily_calories,

        "daily_nutrition_targets": macro_targets,

        "meal_nutrition_targets": meal_targets,

        "recommendations": recommendations,

        "disclaimer": (
            "Nutrition values are estimates for an educational "
            "prototype. They are not medical advice or a "
            "clinically validated diet plan."
        )
    }


def generate_personalized_diet_plan(data):
    nutrition_profile = generate_nutrition_profile(data)

    raw_meal_targets = nutrition_profile[
        "meal_nutrition_targets"
    ]

    # Convert API target field names into optimizer field names.
    optimizer_targets = {}

    for meal_name, target in raw_meal_targets.items():
        optimizer_targets[meal_name] = {
            "calories": target["calories_kcal"],
            "protein": target["protein_g"],
            "carbohydrates": target["carbohydrates_g"],
            "fat": target["fat_g"]
        }

    optimized_plan = generate_daily_meal_plan(
        diet_type=data["diet_type"],
        meal_targets=optimizer_targets,
        attempts=500
    )

    return {
        "profile": nutrition_profile["profile"],

        "body_metrics": nutrition_profile["body_metrics"],

        "estimated_daily_calories": (
            nutrition_profile["estimated_daily_calories"]
        ),

        "daily_nutrition_targets": (
            nutrition_profile["daily_nutrition_targets"]
        ),

        "meal_nutrition_targets": raw_meal_targets,

        "generated_meal_plan": optimized_plan,

        "recommendations": nutrition_profile["recommendations"],

        "disclaimer": nutrition_profile["disclaimer"]
    }
