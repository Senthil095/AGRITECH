import os
import json
import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from tensorflow.keras.applications import MobileNetV2
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D, Dropout
from tensorflow.keras.models import Model
from tensorflow.keras.optimizers import Adam
from tensorflow.keras.callbacks import EarlyStopping

# =======================
# PATHS
# =======================
BASE_DIR = "dataset"
TRAIN_DIR = os.path.join(BASE_DIR, "train")
MODEL_DIR = "model"

os.makedirs(MODEL_DIR, exist_ok=True)

# =======================
# PARAMETERS
# =======================
IMG_SIZE = (224, 224)
BATCH_SIZE = 32
EPOCHS = 10
LR = 0.0001
VALIDATION_SPLIT = 0.2

# =======================
# DATA GENERATORS
# =======================
datagen = ImageDataGenerator(
    rescale=1.0 / 255,
    rotation_range=25,
    zoom_range=0.2,
    horizontal_flip=True,
    validation_split=VALIDATION_SPLIT
)

train_generator = datagen.flow_from_directory(
    TRAIN_DIR,
    target_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    class_mode="categorical",
    subset="training",
    shuffle=True
)

val_generator = datagen.flow_from_directory(
    TRAIN_DIR,
    target_size=IMG_SIZE,
    batch_size=BATCH_SIZE,
    class_mode="categorical",
    subset="validation",
    shuffle=False
)

NUM_CLASSES = train_generator.num_classes
print(f"\n✅ Detected {NUM_CLASSES} classes")
print("Class mapping:", train_generator.class_indices)

# =======================
# SAVE LABELS
# =======================
labels = {v: k for k, v in train_generator.class_indices.items()}
with open("labels.json", "w") as f:
    json.dump(labels, f, indent=4)

print("✅ labels.json saved")

# =======================
# MODEL
# =======================
base_model = MobileNetV2(
    weights="imagenet",
    include_top=False,
    input_shape=(224, 224, 3)
)

base_model.trainable = False  # transfer learning

x = base_model.output
x = GlobalAveragePooling2D()(x)
x = Dense(256, activation="relu")(x)
x = Dropout(0.4)(x)
outputs = Dense(NUM_CLASSES, activation="softmax")(x)

model = Model(inputs=base_model.input, outputs=outputs)

model.compile(
    optimizer=Adam(learning_rate=LR),
    loss="categorical_crossentropy",
    metrics=["accuracy"]
)

model.summary()

# =======================
# TRAIN
# =======================
early_stop = EarlyStopping(
    monitor="val_loss",
    patience=3,
    restore_best_weights=True
)

model.fit(
    train_generator,
    validation_data=val_generator,
    epochs=EPOCHS,
    callbacks=[early_stop]
)

# =======================
# SAVE MODEL
# =======================
model.save(os.path.join(MODEL_DIR, "plant_disease_model.h5"))
print("\n✅ Model trained and saved successfully")
