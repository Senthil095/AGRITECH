import numpy as np
import json
import os
from PIL import Image

# Don't import tensorflow at module level - will import lazily when needed
MODEL_PATH = "../ml_model/model/plant_disease_model.h5"
LABELS_PATH = "../ml_model/labels.json"

# Load model and labels only when needed (lazy loading)
_model = None
_labels = None

def _load_model_and_labels():
    """Lazy load the model and labels only when predict_disease is first called."""
    global _model, _labels
    
    if _model is None:
        try:
            import tensorflow as tf
            _model = tf.keras.models.load_model(MODEL_PATH)
        except ImportError as e:
            raise ImportError(f"TensorFlow is required for disease detection: {e}")
        except Exception as e:
            # Fallback for different tensorflow versions
            try:
                from keras.models import load_model
                _model = load_model(MODEL_PATH)
            except Exception as e2:
                raise Exception(f"Failed to load model: {e}. Fallback also failed: {e2}")
    
    if _labels is None:
        with open(LABELS_PATH) as f:
            _labels = json.load(f)
    
    return _model, _labels

def predict_disease(image: Image.Image):
    # Load model and labels on first use
    model, labels = _load_model_and_labels()
    
    image = image.resize((224, 224))
    img_array = np.array(image) / 255.0
    img_array = np.expand_dims(img_array, axis=0)

    preds = model.predict(img_array)[0]
    class_index = np.argmax(preds)
    
    disease_label = labels[str(class_index)]
    
    # Extract crop type from label (format: "Tomato___Early_Blight" or "Potato___Late_Blight")
    if "___" in disease_label:
        crop_type = disease_label.split("___")[0]
        disease_only = disease_label.split("___")[1].replace("_", " ")
    else:
        # Fallback if format is different
        crop_type = "Unknown"
        disease_only = disease_label.replace("_", " ")

    return {
        "disease": disease_label,  # Full label
        "crop_type": crop_type,  # e.g., "Tomato", "Potato"
        "disease_name": disease_only,  # e.g., "Early Blight"
        "confidence": float(preds[class_index])
    }

