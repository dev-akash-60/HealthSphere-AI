
from fastapi import APIRouter, File, UploadFile, HTTPException
from PIL import UnidentifiedImageError

from App.Services.skin_disease_service import (
    predict_skin_disease
)

router = APIRouter(
    prefix="/api/skin-disease",
    tags=["Skin Disease Detection"]
)


@router.post("/predict")
async def predict_skin_image(
    file: UploadFile = File(...)
):
    allowed_types = [
        "image/jpeg",
        "image/png",
        "image/webp"
    ]

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Upload a JPG, PNG, or WEBP image."
        )

    try:
        result = predict_skin_disease(file.file)

        return {
            "success": True,
            "message": "Skin image analyzed successfully.",
            "result": result
        }

    except (UnidentifiedImageError, OSError):
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is not a valid image."
        )

    except FileNotFoundError as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="An error occurred during skin image analysis."
        )
