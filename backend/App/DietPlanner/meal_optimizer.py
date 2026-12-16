
# backend/App/DietPlanner/meal_optimizer.py

import ast
import random
import re
from collections import Counter

import numpy as np
import pandas as pd

from .model_loader import get_food_database


# ============================================================
# NUTRIENT MAPPING
# ============================================================

NUTRIENTS = {
    "calories": "Calories (kcal)",
    "protein": "Protein (g)",
    "carbohydrates": "Carbohydrates (g)",
    "fat": "Fats (g)",
    "sugar": "Free Sugar (g)",
    "fibre": "Fibre (g)",
    "sodium": "Sodium (mg)"
}


# ============================================================
# DIETARY FILTERING
# ============================================================

NON_VEGETARIAN_TERMS = [
    "chicken", "mutton", "beef", "pork", "fish",
    "prawn", "shrimp", "crab", "lobster", "seafood",
    "sea food", "meat", "salami", "bacon", "ham",
    "sausage", "lamb", "tuna", "sardine", "anchovy"
]

EGG_TERMS = [
    "egg", "eggs", "omelette", "omelet", "ande"
]

DAIRY_TERMS = [
    "milk", "paneer", "cheese", "curd", "yogurt",
    "yoghurt", "butter", "ghee", "cream", "whey",
    "buttermilk", "khoya", "khoa"
]


def normalize_text(value):
    if pd.isna(value):
        return ""

    return str(value).strip().lower()


def contains_term(text, terms):
    """
    Match complete words or phrases.
    Prevents accidental matches such as 'egg' inside 'eggplant'.
    """
    text = normalize_text(text)

    for term in terms:
        pattern = (
            r"(?<![a-zA-Z0-9])"
            + re.escape(term.lower())
            + r"(?![a-zA-Z0-9])"
        )

        if re.search(pattern, text):
            return True

    return False


def clean_warning(value):
    """
    Convert missing warning values to None.
    """
    if value is None:
        return None

    try:
        if pd.isna(value):
            return None
    except (TypeError, ValueError):
        pass

    value = str(value).strip()

    if value.lower() in ("nan", "none", ""):
        return None

    return value


def is_food_allowed(food_name, diet_type, food=None):
    """
    Filter food using verified dietary classification when
    available. Otherwise, use conservative name-based checks.

    Name-based filtering is only a fallback. It cannot guarantee
    dietary suitability without ingredient information.
    """

    diet_type = normalize_text(diet_type)

    if diet_type not in (
        "vegetarian",
        "non_vegetarian",
        "vegan"
    ):
        raise ValueError(
            f"Unsupported diet type: {diet_type}"
        )

    if diet_type == "non_vegetarian":
        return True

    # Prefer a verified dietary classification from the CSV.
    if food is not None and "Diet Classification" in food.index:
        classification = normalize_text(
            food.get("Diet Classification")
        )

        if classification in (
            "vegetarian",
            "non_vegetarian",
            "vegan"
        ):
            if diet_type == "vegetarian":
                return classification in (
                    "vegetarian", "vegan"
                )

            if diet_type == "vegan":
                return classification == "vegan"

    name = normalize_text(food_name)

    contains_nonveg = contains_term(
        name, NON_VEGETARIAN_TERMS
    )

    contains_egg = contains_term(
        name, EGG_TERMS
    )

    contains_dairy = contains_term(
        name, DAIRY_TERMS
    )

    if contains_nonveg or contains_egg:
        return False

    if diet_type == "vegan" and contains_dairy:
        return False

    return True


# ============================================================
# MEAL ELIGIBILITY
# ============================================================

def parse_meal_list(row):
    """
    Read Meal List or Suitable Meals from the food database.
    Supports Python-style lists and comma-separated strings.
    """

    value = row.get("Meal List", None)

    if isinstance(value, list):
        return [
            normalize_text(item)
            for item in value
        ]

    if isinstance(value, str) and value.strip():
        try:
            parsed = ast.literal_eval(value)

            if isinstance(parsed, list):
                return [
                    normalize_text(item)
                    for item in parsed
                ]

        except (ValueError, SyntaxError):
            pass

        # Fallback for ordinary comma-separated values.
        return [
            normalize_text(item)
            for item in re.split(r"[,;]", value)
            if item.strip()
        ]

    suitable = row.get("Suitable Meals", "")

    if isinstance(suitable, str):
        return [
            normalize_text(item)
            for item in re.split(r"[,;]", suitable)
            if item.strip()
        ]

    return []


def get_candidates(df, meal_name, diet_type):
    """
    Return foods suitable for the requested meal and diet.
    """

    meal_name = normalize_text(meal_name)

    meal_mask = df.apply(
        lambda row: meal_name in parse_meal_list(row),
        axis=1
    )

    candidates = df[meal_mask].copy()

    diet_mask = candidates.apply(
        lambda row: is_food_allowed(
            row.get("Dish Name", ""),
            diet_type,
            row
        ),
        axis=1
    )

    candidates = candidates[diet_mask]

    return candidates.reset_index(drop=True)


# ============================================================
# NUTRITION CALCULATIONS
# ============================================================

def food_nutrients(food, portion_grams):
    """
    Scale nutritional values from 100g to the selected portion.
    """

    multiplier = float(portion_grams) / 100.0

    result = {}

    for key, column in NUTRIENTS.items():
        value = pd.to_numeric(
            food.get(column),
            errors="coerce"
        )

        if pd.isna(value) or not np.isfinite(value):
            raise ValueError(
                f"Invalid nutritional value for {column} "
                f"in food: {food.get('Dish Name', 'Unknown')}"
            )

        result[key] = round(
            float(value) * multiplier,
            2
        )

    return result


def get_empty_nutrients():
    return {
        key: 0.0
        for key in NUTRIENTS
    }


def add_nutrients(total, values):
    for key in NUTRIENTS:
        total[key] += float(values.get(key, 0.0))

    return total


# ============================================================
# CLUSTER-AWARE FOOD SELECTION
# ============================================================

def choose_random_food(
    pool,
    used_names=None,
    cluster_counts=None
):
    """
    Select a food while encouraging variety between K-Means
    clusters.

    K-Means clusters represent nutritional similarity.
    They are NOT health-quality categories.
    """

    if pool.empty:
        return None

    used_names = used_names or set()
    cluster_counts = cluster_counts or Counter()

    available = pool[
        ~pool["Dish Name"].isin(used_names)
    ].copy()

    if available.empty:
        available = pool.copy()

    if available.empty:
        return None

    available["_cluster_count"] = (
        available["Cluster"]
        .apply(
            lambda cluster: cluster_counts.get(
                int(cluster), 0
            )
        )
    )

    # Prefer clusters used less often.
    minimum_count = available[
        "_cluster_count"
    ].min()

    preferred = available[
        available["_cluster_count"] == minimum_count
    ]

    selected = preferred.iloc[
        random.randrange(len(preferred))
    ]

    return selected.drop(
        labels=["_cluster_count"]
    )


# ============================================================
# MEAL COMPOSITION PATTERNS
# ============================================================

def get_meal_patterns(meal_name):
    """
    Define realistic food-role combinations.

    Complete Meal is handled separately because it should
    replace a main + staple combination.
    """

    patterns = {

        "breakfast": [

            [
                ["Staple"],
                [
                    "Protein Main",
                    "Savoury Snack",
                    "Vegetable Main"
                ]
            ],

            [
                ["Staple"],
                ["Vegetable Main"],
                [
                    "Protein Main",
                    "Savoury Snack"
                ]
            ]

        ],

        "lunch": [

            # A complete meal can stand alone.
            [
                ["Complete Meal"]
            ],

            # Standard lunch.
            [
                [
                    "Protein Main",
                    "Pulse Main",
                    "Vegetable Main"
                ],
                ["Staple"],
                [
                    "Vegetable Side",
                    "Vegetable/Pulse Side"
                ]
            ],

            [
                [
                    "Pulse Main",
                    "Vegetable Main"
                ],
                ["Staple"],
                [
                    "Vegetable Side",
                    "Vegetable/Pulse Side"
                ]
            ]

        ],

        "snack": [

            [
                [
                    "Savoury Snack",
                    "Fried Snack",
                    "Protein Snack",
                    "Fruit Snack",
                    "Snack"
                ]
            ]

        ],

        "dinner": [

            # Complete meal can replace the other components.
            [
                ["Complete Meal"]
            ],

            [
                [
                    "Protein Main",
                    "Pulse Main",
                    "Vegetable Main"
                ],
                ["Staple"],
                [
                    "Vegetable Side",
                    "Vegetable/Pulse Side"
                ]
            ],

            [
                [
                    "Pulse Main",
                    "Vegetable Main"
                ],
                ["Staple"],
                [
                    "Vegetable Side",
                    "Vegetable/Pulse Side"
                ]
            ]

        ]
    }

    return patterns.get(meal_name, [])


# ============================================================
# NUTRITION TARGET SCORING
# ============================================================

def calculate_meal_score(nutrients, target):
    """
    Score a meal using normalized nutritional errors.

    Protein deficits receive a stronger penalty.
    Excess fat is penalized more than a moderate fat deficit.
    """

    weights = {
        "calories": 0.35,
        "protein": 0.35,
        "carbohydrates": 0.15,
        "fat": 0.15
    }

    score = 0.0

    for key, weight in weights.items():

        target_value = float(
            target.get(key, 0)
        )

        if target_value <= 0:
            continue

        actual_value = float(
            nutrients.get(key, 0)
        )

        relative_error = (
            abs(actual_value - target_value)
            / target_value
        )

        # Protein shortage matters more than overshooting.
        if key == "protein" and actual_value < target_value:
            relative_error *= 1.5

        # Avoid excessively high fat relative to the target.
        elif key == "fat" and actual_value > target_value:
            relative_error *= 1.25

        score += weight * relative_error

    # Include sodium only when an explicit target exists.
    if target.get("sodium") is not None:
        sodium_target = float(target["sodium"])

        if sodium_target > 0:
            sodium_error = (
                float(nutrients["sodium"]) - sodium_target
            ) / sodium_target

            score += 0.05 * abs(sodium_error)

    return score


# ============================================================
# MEAL GENERATION
# ============================================================

def generate_meal(
    df,
    meal_name,
    target,
    diet_type,
    attempts=500,
    used_names=None,
    cluster_counts=None
):
    """
    Generate the best meal from randomized food combinations
    and portion sizes.
    """

    candidates = get_candidates(
        df,
        meal_name,
        diet_type
    )

    if candidates.empty:
        raise ValueError(
            f"No eligible foods found for {meal_name} "
            f"with diet type {diet_type}."
        )

    patterns = get_meal_patterns(meal_name)

    if not patterns:
        raise ValueError(
            f"No meal composition defined for {meal_name}."
        )

    used_names = (
        used_names if used_names is not None else set()
    )

    cluster_counts = (
        cluster_counts
        if cluster_counts is not None
        else Counter()
    )

    best_plan = None
    best_score = float("inf")

    attempts = max(1, int(attempts))

    for _ in range(attempts):

        pattern = random.choice(patterns)

        selected_foods = []
        total = get_empty_nutrients()

        selected_names = set()
        selected_clusters = []

        valid_plan = True

        for role_options in pattern:

            role_pool = candidates[
                candidates["Food Role"].isin(role_options)
            ]

            food = choose_random_food(
                role_pool,
                used_names | selected_names,
                cluster_counts
            )

            if food is None:
                valid_plan = False
                break

            dish_name = str(food["Dish Name"])

            selected_names.add(dish_name)

            minimum = float(
                food["Minimum Portion (g)"]
            )

            maximum = float(
                food["Maximum Portion (g)"]
            )

            if minimum <= 0 or maximum < minimum:
                valid_plan = False
                break

            portion = random.uniform(
                minimum,
                maximum
            )

            nutrients = food_nutrients(
                food,
                portion
            )

            add_nutrients(
                total,
                nutrients
            )

            cluster = int(food["Cluster"])

            selected_clusters.append(cluster)

            selected_foods.append({
                "dish_name": dish_name,
                "food_role": str(food["Food Role"]),
                "portion_g": round(portion, 1),
                "cluster": cluster,
                "nutrients": nutrients,
                "nutritional_warning": clean_warning(
                    food.get("Nutritional Warning")
                )
            })

        if not valid_plan:
            continue

        score = calculate_meal_score(
            total,
            target
        )

        # Small penalty for repeatedly choosing the same
        # cluster within a meal.
        cluster_frequency = Counter(
            selected_clusters
        )

        duplicate_cluster_penalty = sum(
            max(count - 1, 0)
            for count in cluster_frequency.values()
        )

        score += 0.015 * duplicate_cluster_penalty

        # Encourage variety across the complete day.
        daily_cluster_penalty = sum(
            cluster_counts.get(cluster, 0)
            for cluster in selected_clusters
        )

        score += 0.005 * daily_cluster_penalty

        if score < best_score:

            best_score = score

            best_plan = {
                "foods": selected_foods,
                "nutrition": {
                    key: round(value, 2)
                    for key, value in total.items()
                },
                "score": round(score, 5)
            }

    if best_plan is None:
        raise ValueError(
            f"Unable to create a meal plan for {meal_name}. "
            "Check food roles, portion limits and meal "
            "eligibility in the CSV."
        )

    # Update daily diversity tracking only with the
    # selected best meal.
    for food in best_plan["foods"]:

        used_names.add(
            food["dish_name"]
        )

        cluster_counts[
            food["cluster"]
        ] += 1

    return best_plan


# ============================================================
# FULL-DAY MEAL PLAN GENERATION
# ============================================================

def generate_daily_meal_plan(
    diet_type,
    meal_targets,
    attempts=500
):
    """
    Generate breakfast, lunch, snack and dinner.

    Maintains daily food-name and cluster diversity.
    """

    df = get_food_database()

    if df.empty:
        raise ValueError(
            "Food database is empty."
        )

    daily_plan = {}
    daily_total = get_empty_nutrients()

    used_names = set()
    cluster_counts = Counter()

    meal_names = [
        "breakfast",
        "lunch",
        "snack",
        "dinner"
    ]

    for meal_name in meal_names:

        target = meal_targets.get(meal_name)

        if not target:
            raise ValueError(
                f"Missing nutrition target for {meal_name}."
            )

        meal = generate_meal(
            df=df,
            meal_name=meal_name,
            target=target,
            diet_type=diet_type,
            attempts=attempts,
            used_names=used_names,
            cluster_counts=cluster_counts
        )

        daily_plan[meal_name] = meal

        add_nutrients(
            daily_total,
            meal["nutrition"]
        )

    daily_total = {
        key: round(value, 2)
        for key, value in daily_total.items()
    }

    return {
        "diet_type": diet_type,
        "meals": daily_plan,
        "daily_nutrition": daily_total,
        "cluster_distribution": {
            str(cluster): count
            for cluster, count in cluster_counts.items()
        },
        "optimization_method": (
            "Randomized food-combination and portion search "
            "with weighted nutrition scoring and cluster-based "
            "food diversity"
        ),
        "model": "K-Means food similarity clustering"
    }
