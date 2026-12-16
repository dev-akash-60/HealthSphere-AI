
# backend/App/DietPlanner/routes.py

from fastapi import APIRouter, HTTPException

from .schemas import NutritionRequest

from .service import (
    generate_nutrition_profile,
    generate_personalized_diet_plan
)

from .model_loader import (
    get_food_database,
    get_model_information
)


router = APIRouter(
    prefix="/api/diet",
    tags=["NutriSphere AI"]
)


@router.post("/calculate")
async def calculate_nutrition(data: NutritionRequest):
    try:
        result = generate_nutrition_profile(
            data.model_dump()
        )

        return {
            "success": True,
            "message": "Nutrition profile calculated successfully",
            "data": result
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Nutrition calculation failed: {str(error)}"
        )


@router.post("/generate-plan")
async def generate_diet_plan(data: NutritionRequest):
    try:
        result = generate_personalized_diet_plan(
            data.model_dump()
        )

        return {
            "success": True,
            "message": "Personalized meal plan generated successfully",
            "data": result
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Diet plan generation failed: {str(error)}"
        )


@router.get("/foods")
async def get_foods():
    try:
        df = get_food_database()

        return {
            "success": True,
            "total_foods": len(df),
            "foods": df[
                [
                    "Dish Name",
                    "Food Category",
                    "Food Role",
                    "Cluster"
                ]
            ].to_dict(orient="records")
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Unable to load food database: {str(error)}"
        )


@router.get("/health")
async def diet_health():
    try:
        model_info = get_model_information()

        return {
            "success": True,
            "module": "NutriSphere AI",
            "status": "Running",
            "model_information": model_info
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
