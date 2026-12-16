
import json
from pathlib import Path

import numpy as np
import tensorflow as tf
from PIL import Image


BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_DIR = BASE_DIR / "models"

MODEL_PATH = MODEL_DIR / "healthsphere_skin_model.keras"
CLASS_NAMES_PATH = MODEL_DIR / "class_names.json"

IMG_SIZE = (224, 224)

_model = None
_class_names = None


def load_skin_model():
    global _model, _class_names

    if _model is None:
        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Skin disease model not found: {MODEL_PATH}"
            )

        if not CLASS_NAMES_PATH.exists():
            raise FileNotFoundError(
                f"Class names file not found: {CLASS_NAMES_PATH}"
            )

        _model = tf.keras.models.load_model(MODEL_PATH)

        with open(CLASS_NAMES_PATH, "r", encoding="utf-8") as file:
            _class_names = json.load(file)

        if len(_class_names) != 22:
            raise ValueError(
                "Expected 22 skin disease classes."
            )

        if _model.output_shape[-1] != len(_class_names):
            raise ValueError(
                "Model output count does not match class names."
            )

    return _model, _class_names


def predict_skin_disease(image_file):
    model, class_names = load_skin_model()

    try:
        image = Image.open(image_file).convert("RGB")
        image = image.resize(IMG_SIZE)

        image_array = np.array(image, dtype=np.float32)
        image_array = np.expand_dims(image_array, axis=0)

        # EfficientNetB0 handles input rescaling internally.
        predictions = model.predict(image_array, verbose=0)[0]

        predicted_index = int(np.argmax(predictions))
        confidence = float(predictions[predicted_index]) * 100

        top_indices = np.argsort(predictions)[::-1][:3]

        top_predictions = [
            {
                "disease": class_names[int(index)],
                "confidence": round(
                    float(predictions[index]) * 100, 2
                )
            }
            for index in top_indices
        ]

        return {
            "predicted_disease": class_names[predicted_index],
            "confidence": round(confidence, 2),
            "top_predictions": top_predictions
        }

    except Exception as error:
        raise ValueError(
            f"Unable to process the uploaded image: {error}"
        ) from error
