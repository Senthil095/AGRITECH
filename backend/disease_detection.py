import os
import numpy as np
import json
from PIL import Image

# Use TensorFlow as the Keras backend (required for loading legacy .h5 models)
os.environ['TF_USE_LEGACY_KERAS'] = '1'

# HuggingFace cached model path
HF_MODEL_PATH = os.path.expanduser(
    "~/.cache/huggingface/hub/models--liriope--PlantDiseaseDetection/"
    "snapshots/1f17a46cdcb990f46d63b4874b953ade84e2c726/"
    "plant_disease_efficientnetb4.h5"
)

# Labels path (38 PlantVillage classes)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
LABELS_PATH = os.path.join(BASE_DIR, "..", "ml_model", "labels.json")

# Model input size (EfficientNetB4)
IMG_SIZE = (380, 380)

# Lazy-loaded globals
_model = None
_labels = None


def _load_model_and_labels():
    """Lazy load the HuggingFace PlantDiseaseDetection model and labels."""
    global _model, _labels

    if _model is None:
        try:
            import tf_keras as keras
            print(f"Loading PlantDiseaseDetection model from: {HF_MODEL_PATH}")
            _model = keras.models.load_model(HF_MODEL_PATH, compile=False)
            print(f"Model loaded successfully! Input: {_model.input_shape}, Output: {_model.output_shape}")
        except Exception as e:
            raise RuntimeError(
                f"Failed to load PlantDiseaseDetection model: {e}\n"
                f"Make sure the model is downloaded. Run:\n"
                f"  pip install tf_keras\n"
                f"  python -c \"import os; os.environ['KERAS_BACKEND']='tensorflow'; "
                f"import keras; keras.saving.load_model('hf://liriope/PlantDiseaseDetection')\""
            )

    if _labels is None:
        with open(LABELS_PATH, "r") as f:
            _labels = json.load(f)

    return _model, _labels


def predict_disease(image: Image.Image):
    """
    Predict plant disease from a PIL Image using the HuggingFace
    liriope/PlantDiseaseDetection EfficientNetB4 model.

    Returns dict with disease, crop_type, disease_name, confidence.
    """
    model, labels = _load_model_and_labels()

    # Resize to 380x380 (EfficientNetB4 input size)
    image = image.resize(IMG_SIZE)
    img_array = np.array(image, dtype=np.float32)

    # Apply EfficientNet preprocessing (scales pixels to [-1, 1])
    from tensorflow.keras.applications.efficientnet import preprocess_input
    img_array = preprocess_input(img_array)

    # Add batch dimension
    img_array = np.expand_dims(img_array, axis=0)

    # Predict
    preds = model.predict(img_array, verbose=0)[0]
    class_index = int(np.argmax(preds))
    confidence = float(preds[class_index])

    disease_label = labels[str(class_index)]

    # Extract crop type and disease name
    # Format: "Tomato___Early_blight" or "Potato___Late_blight"
    if "___" in disease_label:
        crop_type = disease_label.split("___")[0].replace("_", " ").replace(",", ",")
        disease_only = disease_label.split("___")[1].replace("_", " ")
    else:
        crop_type = "Unknown"
        disease_only = disease_label.replace("_", " ")

    return {
        "disease": disease_label,       # Full label e.g. "Tomato___Early_blight"
        "crop_type": crop_type,          # e.g. "Tomato"
        "disease_name": disease_only,    # e.g. "Early blight"
        "confidence": round(confidence, 4)
    }

