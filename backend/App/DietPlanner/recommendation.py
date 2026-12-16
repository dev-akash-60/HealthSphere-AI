
# ============================================================
# NUTRISPHERE AI | DIET RECOMMENDATION ENGINE
# HealthSphere AI
# ============================================================

from typing import Dict, List


# ------------------------------------------------------------
# 1. FOOD RECOMMENDATION DATABASE
# ------------------------------------------------------------

FOOD_DATABASE = {

    "vegetarian": {
        "breakfast": [
            "Oats with milk",
            "Vegetable poha",
            "Idli with sambar",
            "Besan chilla",
            "Vegetable upma"
        ],
        "lunch": [
            "Dal with brown rice",
            "Roti with mixed vegetables",
            "Paneer curry with roti",
            "Vegetable khichdi",
            "Chickpea curry with rice"
        ],
        "snacks": [
            "Apple",
            "Roasted chana",
            "Almonds",
            "Sprouts salad",
            "Plain curd"
        ],
        "dinner": [
            "Vegetable soup with roti",
            "Paneer bhurji with roti",
            "Dal with vegetables",
            "Mixed vegetable khichdi",
            "Tofu with vegetables"
        ]
    },

    "non_vegetarian": {
        "breakfast": [
            "Boiled eggs with whole wheat toast",
            "Vegetable omelette",
            "Oats with milk",
            "Egg sandwich",
            "Idli with sambar"
        ],
        "lunch": [
            "Grilled chicken with rice",
            "Fish curry with rice",
            "Chicken curry with roti",
            "Egg curry with rice",
            "Dal with vegetables"
        ],
        "snacks": [
            "Boiled eggs",
            "Apple",
            "Roasted chana",
            "Plain curd",
            "Almonds"
        ],
        "dinner": [
            "Grilled fish with vegetables",
            "Chicken soup",
            "Egg bhurji with roti",
            "Dal with vegetables",
            "Chicken with brown rice"
        ]
    },

    "vegan": {
        "breakfast": [
            "Oats with soy milk",
            "Besan chilla",
            "Vegetable poha",
            "Peanut butter toast",
            "Fruit smoothie with soy milk"
        ],
        "lunch": [
            "Chickpea curry with rice",
            "Dal with roti",
            "Tofu vegetable curry",
            "Rajma with brown rice",
            "Mixed vegetable khichdi"
        ],
        "snacks": [
            "Apple",
            "Roasted chickpeas",
            "Almonds",
            "Fruit salad",
            "Sprouts salad"
        ],
        "dinner": [
            "Tofu with vegetables",
            "Lentil soup with roti",
            "Vegetable pulao",
            "Chickpea salad",
            "Mixed vegetable soup"
        ]
    }
}


# ------------------------------------------------------------
# 2. GOAL-BASED RECOMMENDATIONS
# ------------------------------------------------------------

GOAL_RECOMMENDATIONS = {

    "weight_loss": {
        "message": (
            "Focus on balanced meals, appropriate portions, "
            "vegetables, protein and fiber."
        ),
        "tips": [
            "Include vegetables in your main meals.",
            "Choose whole grains where possible.",
            "Include a protein source in each main meal.",
            "Limit sugary drinks and highly processed foods.",
            "Maintain regular physical activity."
        ]
    },

    "weight_gain": {
        "message": (
            "Focus on adequate energy intake and "
            "nutrient-dense foods."
        ),
        "tips": [
            "Include energy-dense nutritious foods.",
            "Add nuts and seeds to suitable meals.",
            "Include protein-rich foods.",
            "Eat regular balanced meals and snacks.",
            "Combine appropriate nutrition with strength training."
        ]
    },

    "maintain": {
        "message": (
            "Maintain balanced nutrition and consistent "
            "healthy eating habits."
        ),
        "tips": [
            "Eat a variety of fruits and vegetables.",
            "Include adequate protein.",
            "Choose whole grains.",
            "Maintain regular meal timings.",
            "Stay hydrated."
        ]
    }
}


# ------------------------------------------------------------
# 3. FOOD CATEGORY RECOMMENDATIONS
# ------------------------------------------------------------

def get_food_recommendations(diet_type: str) -> Dict:

    diet_type = diet_type.lower().strip()

    if diet_type not in FOOD_DATABASE:
        raise ValueError("Unsupported diet preference.")

    return FOOD_DATABASE[diet_type]


# ------------------------------------------------------------
# 4. GOAL RECOMMENDATIONS
# ------------------------------------------------------------

def get_goal_recommendations(goal: str) -> Dict:

    goal = goal.lower().strip()

    if goal not in GOAL_RECOMMENDATIONS:
        raise ValueError("Unsupported fitness goal.")

    return GOAL_RECOMMENDATIONS[goal]


# ------------------------------------------------------------
# 5. MAIN DIET RECOMMENDATION FUNCTION
# ------------------------------------------------------------

def get_diet_recommendations(
    diet_type: str,
    goal: str
) -> Dict:

    diet_type = diet_type.lower().strip()
    goal = goal.lower().strip()

    food_plan = get_food_recommendations(diet_type)

    goal_plan = get_goal_recommendations(goal)

    return {

        "diet_type": diet_type,

        "goal": goal,

        "recommended_meals": food_plan,

        "goal_message": goal_plan["message"],

        "health_tips": goal_plan["tips"]

    }


# ------------------------------------------------------------
# 6. HEALTHY FOOD ALTERNATIVES
# ------------------------------------------------------------

FOOD_ALTERNATIVES = {

    "white_rice": [
        "Brown rice",
        "Millet",
        "Quinoa"
    ],

    "soft_drinks": [
        "Water",
        "Unsweetened lemon water",
        "Unsweetened coconut water"
    ],

    "fried_snacks": [
        "Roasted chana",
        "Roasted makhana",
        "Fresh fruit"
    ],

    "white_bread": [
        "Whole wheat bread",
        "Oat bread"
    ],

    "potato_chips": [
        "Roasted makhana",
        "Roasted chickpeas",
        "Homemade popcorn"
    ]
}


def get_food_alternatives(food_name: str) -> Dict:

    food_name = food_name.lower().strip()

    if food_name not in FOOD_ALTERNATIVES:
        return {
            "food": food_name,
            "alternatives": [],
            "message": "No alternatives found."
        }

    return {
        "food": food_name,
        "alternatives": FOOD_ALTERNATIVES[food_name],
        "message": "Healthy alternatives retrieved successfully."
    }
