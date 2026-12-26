
import os
import json
import threading
from pathlib import Path

# Set resource limits before importing TensorFlow.
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "2")
os.environ.setdefault("OMP_NUM_THREADS", "1")
os.environ.setdefault("TF_NUM_INTRAOP_THREADS", "1")
os.environ.setdefault("TF_NUM_INTEROP_THREADS", "1")

import numpy as np
from PIL import Image


BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_DIR = BASE_DIR / "models"

MODEL_PATH = MODEL_DIR / "healthsphere_skin_model.keras"
CLASS_NAMES_PATH = MODEL_DIR / "class_names.json"

IMG_SIZE = (224, 224)

_model = None
_class_names = None
_tf = None

# Prevent duplicate model loading and concurrent inference.
_model_lock = threading.Lock()
_prediction_lock = threading.Lock()


def load_skin_model():
    global _model, _class_names, _tf

    if _model is not None:
        return _model, _class_names

    with _model_lock:
        if _model is not None:
            return _model, _class_names

        if not MODEL_PATH.exists():
            raise FileNotFoundError(
                f"Skin disease model not found: {MODEL_PATH}"
            )

        if not CLASS_NAMES_PATH.exists():
            raise FileNotFoundError(
                f"Class names file not found: {CLASS_NAMES_PATH}"
            )

        # TensorFlow is imported only when this model is needed.
        import tensorflow as tf

        _tf = tf

        # Configure CPU threading.
        try:
            tf.config.threading.set_intra_op_parallelism_threads(1)
            tf.config.threading.set_inter_op_parallelism_threads(1)
        except RuntimeError:
            pass

        model = tf.keras.models.load_model(
            MODEL_PATH,
            compile=False
        )

        with open(CLASS_NAMES_PATH, "r", encoding="utf-8") as file:
            class_names = json.load(file)

        if len(class_names) != 22:
            raise ValueError(
                "Expected 22 skin disease classes."
            )

        if model.output_shape[-1] != len(class_names):
            raise ValueError(
                "Model output count does not match class names."
            )

        _model = model
        _class_names = class_names

        return _model, _class_names


def predict_skin_disease(image_file):
    model, class_names = load_skin_model()

    try:
        # Read and preprocess the uploaded image.
        with Image.open(image_file) as image:
            image = image.convert("RGB")
            image = image.resize(IMG_SIZE)

            image_array = np.asarray(
                image,
                dtype=np.float32
            )

        image_array = np.expand_dims(image_array, axis=0)

        # EfficientNetB0 handles input rescaling internally.
        # Serialize inference to reduce peak memory usage.
        with _prediction_lock:
            prediction_tensor = model(
                image_array,
                training=False
            )

            predictions = prediction_tensor.numpy()[0]

        predicted_index = int(np.argmax(predictions))

        confidence = float(
            predictions[predicted_index]
        ) * 100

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

    finally:
        if "image_array" in locals():
            del image_array
