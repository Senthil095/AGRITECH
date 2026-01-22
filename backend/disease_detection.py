import tensorflow as tf
import numpy as np
from PIL import Image
import json
import os

MODEL_PATH = "../ml_model/model/plant_disease_model.h5"
LABELS_PATH = "../ml_model/labels.json"

model = tf.keras.models.load_model(MODEL_PATH)

with open(LABELS_PATH) as f:
    labels = json.load(f)

def predict_disease(image: Image.Image):
    image = image.resize((224, 224))
    img_array = np.array(image) / 255.0
    img_array = np.expand_dims(img_array, axis=0)

    preds = model.predict(img_array)[0]
    class_index = np.argmax(preds)

    return {
        "disease": labels[str(class_index)],
        "confidence": float(preds[class_index])
    }
