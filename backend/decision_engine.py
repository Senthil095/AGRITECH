import json
import os

# -------------------------------
# Load pesticide database
# -------------------------------
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PESTICIDE_PATH = os.path.join(BASE_DIR, "database", "pesticides.json")

with open(PESTICIDE_PATH, "r", encoding="utf-8") as f:
    PESTICIDES = json.load(f)["pesticides"]


# -------------------------------
# Helpers
# -------------------------------
def normalize_disease_name(disease: str) -> str:
    """
    Converts:
    Tomato___Early_blight -> early_blight
    Potato___Late_blight -> late_blight
    """
    if not disease:
        return ""
    return disease.split("___")[-1].lower()


# -------------------------------
# Main pesticide recommendation logic
# -------------------------------
def recommend_pesticides(disease_name: str):
    """
    Returns a list of pesticide recommendations
    based on detected disease.
    """

    disease_key = normalize_disease_name(disease_name)

    # ✅ Healthy case (very important)
    if "healthy" in disease_key:
        return [
            {
                "name": "No pesticide required",
                "type": "Preventive",
                "dosage": "Not applicable",
                "frequency": "Not required",
                "environmental_impact": "None"
            }
        ]

    results = []

    for pesticide in PESTICIDES:
        target_diseases = [
            d.lower().replace(" ", "_")
            for d in pesticide.get("target_diseases", [])
        ]

        if disease_key in target_diseases:
            results.append({
                "name": pesticide.get("name"),
                "type": pesticide.get("type"),
                "dosage": pesticide.get("dosage"),
                "frequency": pesticide.get("frequency"),
                "environmental_impact": pesticide.get("environmental_impact"),
                "effectiveness": pesticide.get("effectiveness"),
                "harm_to_beneficials": pesticide.get("harm_to_beneficials"),
                "price_per_kg": pesticide.get("price_per_kg") or pesticide.get("price_per_liter"),
                "application_method": pesticide.get("application_method", "")
            })

    # ✅ Fallback (unknown disease)
    if not results:
        return [
            {
                "name": "Consult agricultural expert",
                "type": "Advisory",
                "dosage": "N/A",
                "frequency": "N/A",
                "environmental_impact": "Unknown"
            }
        ]

    return results
