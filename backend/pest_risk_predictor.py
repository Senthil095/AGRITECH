"""
Pest Risk Predictor Module
Rule-based pest risk prediction using weather thresholds and pest biology.
⚠️ NO ML - Uses only weather parameters, growth stage, and seasonal patterns.
This module is ADDITIVE - completely independent from disease risk prediction.
"""

import json
import os
from datetime import datetime
from typing import Dict, List, Optional, Any

# Load pest data
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PEST_DATA_PATH = os.path.join(BASE_DIR, "database", "pest_risk_thresholds.json")

# Cache
_pest_data_cache = None


def _load_pest_data() -> Dict:
    """Load pest risk thresholds from JSON file."""
    global _pest_data_cache
    
    if _pest_data_cache is None:
        try:
            with open(PEST_DATA_PATH, "r", encoding="utf-8") as f:
                _pest_data_cache = json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            return {"pests": {}, "risk_scoring_weights": {}, "risk_classification": {}}
    
    return _pest_data_cache


def _get_current_month() -> str:
    """Get current month name in lowercase."""
    return datetime.now().strftime("%B").lower()


def _normalize_stage(stage: str) -> str:
    """Normalize growth stage name."""
    return stage.lower().replace(" ", "_")


def predict_pest_risk(
    crop: str,
    growth_stage: str,
    weather_data: Dict,
    prefer_organic: bool = True,
    soil_type: str = None
) -> Dict[str, Any]:
    """
    Predict pest risk based on weather conditions, crop, growth stage, and soil type.
    🚫 NO ML - Pure rule-based logic using thresholds and pest biology.
    
    Args:
        crop: Crop name (e.g., 'rice', 'tomato')
        growth_stage: Current growth stage
        weather_data: Weather data dict with:
            - current_weather: {temperature, humidity}
            - forecast: [{...}, ...]
        prefer_organic: Prefer organic preventive measures
        soil_type: Soil type (clay, sandy, loamy, black, red, alluvial)
    
    Returns:
        Dict with pest risk predictions
    """
    try:
        data = _load_pest_data()
        
        # Normalize inputs
        crop_lower = crop.lower()
        stage_normalized = _normalize_stage(growth_stage)
        current_month = _get_current_month()
        
        # Extract weather parameters
        if not weather_data or not weather_data.get("success"):
            return {
                "success": False,
                "message": "Weather data unavailable",
                "data_source": "pest_risk_thresholds.json"
            }
        
        current = weather_data.get("current_weather", {})
        
        # Handle nested temperature structure: {temperature: {current: value}} or {temperature: value}
        temp_data = current.get("temperature")
        if isinstance(temp_data, dict):
            current_temp = temp_data.get("current")
        else:
            current_temp = temp_data
        
        # Handle nested humidity structure: {humidity: {value: val}} or {humidity: val}
        humidity_data = current.get("humidity")
        if isinstance(humidity_data, dict):
            current_humidity = humidity_data.get("value")
        else:
            current_humidity = humidity_data
        
        if current_temp is None or current_humidity is None:
            return {
                "success": False,
                "message": "Incomplete weather data",
                "data_source": "pest_risk_thresholds.json"
            }
        
        # Calculate 3-day total rainfall from forecast
        rainfall_3day = 0
        forecast = weather_data.get("forecast", [])
        if forecast and isinstance(forecast, list):
            # Safely iterate through first 3 days
            for i, day in enumerate(forecast):
                if i >= 3:
                    break
                if isinstance(day, dict):
                    rainfall_3day += day.get("rainfall", 0)
        
        # Get scoring weights
        weights = data.get("risk_scoring_weights", {})
        
        # Find pests affecting this crop
        all_pests = data.get("pests", {})
        pest_predictions = []
        
        for pest_id, pest_info in all_pests.items():
            # Check if pest affects this crop
            if crop_lower not in pest_info.get("affected_crops", []):
                continue
            
            # Initialize risk score and factors
            risk_score = 0
            risk_factors = []
            
            # 1. TEMPERATURE CHECK (30 points + 10 bonus for optimal)
            temp_range = pest_info.get("temperature", {})
            temp_min = temp_range.get("min", 0)
            temp_max = temp_range.get("max", 100)
            temp_optimal = temp_range.get("optimal")
            
            if temp_min <= current_temp <= temp_max:
                risk_score += weights.get("temperature_match", 30)
                risk_factors.append(f"Temperature {current_temp}°C within favorable range ({temp_min}-{temp_max}°C)")
                
                # Bonus for being near optimal
                if temp_optimal and abs(current_temp - temp_optimal) <= 2:
                    risk_score += weights.get("temperature_optimal", 10)
                    risk_factors.append(f"Temperature near optimal ({temp_optimal}°C) for {pest_info.get('common_name')}")
            
            # 2. HUMIDITY CHECK (25 points)
            humidity_range = pest_info.get("humidity", {})
            hum_min = humidity_range.get("min", 0)
            hum_max = humidity_range.get("max", 100)
            
            if hum_min <= current_humidity <= hum_max:
                risk_score += weights.get("humidity_match", 25)
                risk_factors.append(f"Humidity {current_humidity}% within favorable range ({hum_min}-{hum_max}%)")
            
            # 3. GROWTH STAGE CHECK (25 points)
            vulnerable_stages = pest_info.get("growth_stages_at_risk", [])
            if stage_normalized in vulnerable_stages:
                risk_score += weights.get("growth_stage_match", 25)
                risk_factors.append(f"{growth_stage.title()} stage highly susceptible to {pest_info.get('common_name')}")
            else:
                # Partial match
                for vuln_stage in vulnerable_stages:
                    if vuln_stage in stage_normalized or stage_normalized in vuln_stage:
                        risk_score += weights.get("growth_stage_match", 25) * 0.5
                        risk_factors.append(f"{growth_stage.title()} stage moderately susceptible")
                        break
            
            # 4. SEASONAL PEAK CHECK (20 points)
            peak_months = pest_info.get("seasonal_peak_months", [])
            if current_month in peak_months:
                risk_score += weights.get("seasonal_match", 20)
                risk_factors.append(f"{current_month.title()} is peak season for {pest_info.get('common_name')}")
            
            # 5. RAINFALL TRIGGER CHECK (10 points)
            rainfall_trigger = pest_info.get("rainfall_trigger_mm_3day", 0)
            rainfall_note = pest_info.get("rainfall_note", "")
            
            if "low rainfall" in rainfall_note.lower() or "dry" in rainfall_note.lower():
                # Low rainfall favors pest
                if rainfall_3day < rainfall_trigger:
                    risk_score += weights.get("rainfall_trigger", 10)
                    risk_factors.append(f"Low rainfall ({rainfall_3day:.1f}mm) favors pest buildup")
            else:
                # High rainfall triggers pest
                if rainfall_3day >= rainfall_trigger:
                    risk_score += weights.get("rainfall_trigger", 10)
                    risk_factors.append(f"Recent rainfall ({rainfall_3day:.1f}mm) may trigger pest activity")
            
            # Classify risk level
            risk_classification = data.get("risk_classification", {})
            if risk_score >= risk_classification.get("high", {}).get("min", 70):
                risk_level = "high"
            elif risk_score >= risk_classification.get("medium", {}).get("min", 40):
                risk_level = "medium"
            else:
                risk_level = "low"
            
            # Get preventive measures
            measures = pest_info.get("preventive_measures", {})
            if prefer_organic:
                selected_measures = measures.get("organic", [])
            else:
                selected_measures = measures.get("chemical", [])
            
            # Add prediction
            pest_predictions.append({
                "pest_name": pest_id,
                "common_name": pest_info.get("common_name", pest_id.replace("_", " ").title()),
                "risk_score": risk_score,
                "risk_level": risk_level,
                "risk_factors": risk_factors if risk_factors else ["No significant risk factors"],
                "preventive_measures": selected_measures,
                "damage_symptoms": pest_info.get("damage_symptoms", ""),
                "weather_conditions": {
                    "temperature": f"{current_temp}°C",
                    "humidity": f"{current_humidity}%",
                    "rainfall_3day": f"{rainfall_3day:.1f}mm"
                }
            })
        
        # Sort by risk score
        pest_predictions.sort(key=lambda x: x["risk_score"], reverse=True)
        
        # Determine overall risk
        if pest_predictions:
            max_risk_score = pest_predictions[0]["risk_score"]
            if max_risk_score >= 70:
                overall_risk_level = "high"
            elif max_risk_score >= 40:
                overall_risk_level = "medium"
            else:
                overall_risk_level = "low"
        else:
            overall_risk_level = "low"
        
        # Generate alerts
        alerts = []
        high_risk_pests = [p for p in pest_predictions if p["risk_level"] == "high"]
        
        if high_risk_pests:
            for pest in high_risk_pests[:2]:  # Top 2 high-risk pests
                alerts.append(f"⚠️ HIGH RISK: {pest['common_name']} - Take preventive action immediately")
        
        medium_risk_pests = [p for p in pest_predictions if p["risk_level"] == "medium"]
        if medium_risk_pests and not high_risk_pests:
            alerts.append(f"⚡ Moderate risk for {', '.join([p['common_name'] for p in medium_risk_pests[:2]])} - Monitor closely")
        
        if not alerts:
            alerts.append("✅ Low pest risk - Continue routine monitoring")
        
        return {
            "success": True,
            "crop": crop,
            "growth_stage": growth_stage,
            "overall_risk_level": overall_risk_level,
            "pest_predictions": pest_predictions,
            "total_pests_assessed": len(pest_predictions),
            "alerts": alerts,
            "method": "Rule-based thresholds (NO ML)",
            "data_source": "ICAR-NBAIR & State Agricultural Universities"
        }
        
    except Exception as e:
        return {
            "success": False,
            "message": f"Error predicting pest risk: {str(e)}",
            "data_source": "pest_risk_thresholds.json"
        }


# Example usage
if __name__ == "__main__":
    # Test with sample weather
    sample_weather = {
        "success": True,
        "current_weather": {
            "temperature": 28,
            "humidity": 78
        },
        "forecast": [
            {"rainfall": 5},
            {"rainfall": 3},
            {"rainfall": 0}
        ]
    }
    
    result = predict_pest_risk(
        crop="rice",
        growth_stage="tillering",
        weather_data=sample_weather,
        prefer_organic=True
    )
    print(json.dumps(result, indent=2))
