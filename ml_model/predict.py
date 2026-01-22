import tensorflow as tf
import numpy as np
import cv2
import json
import os

MODEL_PATH = "model/plant_disease_model.h5"
LABELS_PATH = "labels.json"

class DiseasePredictor:
    def __init__(self):
        self.model = tf.keras.models.load_model(MODEL_PATH)
        self.img_size = (224, 224)

        with open(LABELS_PATH, "r") as f:
            self.labels = json.load(f)

        # Reverse mapping
        self.class_names = [self.labels[str(i)] for i in range(len(self.labels))]

    def preprocess(self, image_path):
        img = cv2.imread(image_path)
        if img is None:
            raise ValueError("Invalid image path")

        img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
        img = cv2.resize(img, self.img_size)
        img = img / 255.0
        img = np.expand_dims(img, axis=0)

        return img

    def predict(self, image_path):
        img = self.preprocess(image_path)
        preds = self.model.predict(img)[0]

        top_idx = int(np.argmax(preds))
        confidence = float(preds[top_idx])

        return {
            "disease": self.class_names[top_idx],
            "confidence": round(confidence, 4)
        }


if __name__ == "__main__":
    predictor = DiseasePredictor()
    result = predictor.predict("sample.jpg")  # replace with test image
    print(result)
