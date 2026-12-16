
# ============================================================
# NUTRISPHERE AI | PYDANTIC SCHEMAS
# ============================================================

from pydantic import BaseModel, Field
from typing import Literal


class NutritionRequest(BaseModel):

    age: int = Field(gt=0, le=120)

    gender: Literal["male", "female"]

    height: float = Field(gt=0, le=250)

    weight: float = Field(gt=0, le=500)

    activity_level: Literal[
        "sedentary",
        "light",
        "moderate",
        "active",
        "very_active"
    ]

    goal: Literal[
        "weight_loss",
        "weight_gain",
        "maintain"
    ]

    diet_type: Literal[
        "vegetarian",
        "non_vegetarian",
        "vegan"
    ]
