import os
import numpy as np
import json

os.environ['TF_USE_LEGACY_KERAS'] = '1'

# HuggingFace cached model path
HF_MODEL_PATH = os.path.expanduser(
    "~/.cache/huggingface/hub/models--liriope--PlantDiseaseDetection/"
    "snapshots/1f17a46cdcb990f46d63b4874b953ade84e2c726/"
    "plant_disease_efficientnetb4.h5"
)
LABELS_PATH = os.path.join(os.path.dirname(__file__), "labels.json")


class DiseasePredictor:
    def __init__(self):
        import tf_keras as keras
        self.model = keras.models.load_model(HF_MODEL_PATH, compile=False)
        self.img_size = (380, 380)  # EfficientNetB4 input size

        with open(LABELS_PATH, "r") as f:
            self.labels = json.load(f)

        self.class_names = [self.labels[str(i)] for i in range(len(self.labels))]

    def preprocess(self, image_path):
        from PIL import Image
        from tensorflow.keras.applications.efficientnet import preprocess_input

        img = Image.open(image_path).convert("RGB")
        img = img.resize(self.img_size)
        img_array = np.array(img, dtype=np.float32)
        img_array = preprocess_input(img_array)
        img_array = np.expand_dims(img_array, axis=0)
        return img_array

    def predict(self, image_path):
        img = self.preprocess(image_path)
        preds = self.model.predict(img, verbose=0)[0]

        top_idx = int(np.argmax(preds))
        confidence = float(preds[top_idx])
        disease_label = self.class_names[top_idx]

        # Extract crop and disease name
        if "___" in disease_label:
            crop_type = disease_label.split("___")[0].replace("_", " ")
            disease_name = disease_label.split("___")[1].replace("_", " ")
        else:
            crop_type = "Unknown"
            disease_name = disease_label.replace("_", " ")

        return {
            "disease": disease_label,
            "crop_type": crop_type,
            "disease_name": disease_name,
            "confidence": round(confidence, 4)
        }


if __name__ == "__main__":
    import sys

    predictor = DiseasePredictor()

    # Test with provided sample images
    test_images = [
        "pepperbacterialspot.JPG",
        "potatolateblight.JPG",
        "tomatoearlyblight.JPG",
        "toamtomosaicvirus.JPG",
        "sample.JPG",
    ]

    image_path = sys.argv[1] if len(sys.argv) > 1 else None

    if image_path:
        result = predictor.predict(image_path)
        print(f"\n🌿 Crop:       {result['crop_type']}")
        print(f"🦠 Disease:    {result['disease_name']}")
        print(f"🏷️  Label:      {result['disease']}")
        print(f"📊 Confidence: {result['confidence']:.2%}")
    else:
        print("Testing all sample images...\n")
        for img in test_images:
            path = os.path.join(os.path.dirname(__file__), img)
            if os.path.exists(path):
                result = predictor.predict(path)
                print(f"--- {img} ---")
                print(f"  🌿 Crop:       {result['crop_type']}")
                print(f"  🦠 Disease:    {result['disease_name']}")
                print(f"  📊 Confidence: {result['confidence']:.2%}")
                print()
            else:
                print(f"  [skip] {img} not found")
