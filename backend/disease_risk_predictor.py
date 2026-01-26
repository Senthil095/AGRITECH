"""
Disease Risk Prediction Module
Predictive disease risk assessment based on weather conditions, crop, and growth stage.
"""

import os
import json
from datetime import datetime
from typing import Dict, List, Optional, Any

# Load disease thresholds database
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
THRESHOLDS_PATH = os.path.join(BASE_DIR, "database", "disease_risk_thresholds.json")

# Load thresholds at module level
with open(THRESHOLDS_PATH, "r") as f:
    THRESHOLDS_DB = json.load(f)


def predict_disease_risk(
    crop: str,
    growth_stage: str,
    weather_data: Dict,
    prefer_organic: bool = True,
    land_type: str = "flat"
) -> Dict[str, Any]:
    """
    Predict disease risk based on weather conditions and crop details.
    
    Args:
        crop: Crop type (e.g., 'rice', 'tomato')
        growth_stage: Current growth stage
        weather_data: Current weather and forecast from weather_service
        prefer_organic: Whether to prioritize organic recommendations
        land_type: Terrain type (flat/sloped/terrace)
    
    Returns:
        Comprehensive risk prediction with preventive measures
    """
    # Normalize inputs
    crop_lower = crop.lower()
    stage_lower = growth_stage.lower().replace(" ", "_")
    
    # Get weather parameters
    current_weather = weather_data.get("current_weather", weather_data)
    forecast = weather_data.get("forecast", {}).get("forecasts", [])
    
    # Extract current conditions
    current_temp = current_weather.get("temperature", {}).get("current", 25)
    current_humidity = current_weather.get("humidity", {}).get("value", 60)
    current_rainfall = current_weather.get("rainfall", {}).get("last_3h", 0)
    
    # Analyze forecast for risk
    forecast_analysis = analyze_forecast_risk(forecast)
    
    # Get diseases applicable to this crop
    applicable_diseases = get_diseases_for_crop(crop_lower)
    
    # Calculate risk for each disease
    disease_risks = []
    for disease_name, thresholds in applicable_diseases.items():
        risk = calculate_disease_risk(
            disease_name,
            thresholds,
            current_temp,
            current_humidity,
            current_rainfall,
            forecast_analysis,
            stage_lower
        )
        if risk["risk_score"] > 0:
            disease_risks.append(risk)
    
    # Sort by risk score (highest first)
    disease_risks.sort(key=lambda x: x["risk_score"], reverse=True)
    
    # Determine overall risk level
    if disease_risks:
        max_risk = disease_risks[0]["risk_score"]
        if max_risk >= 70:
            overall_risk = "high"
        elif max_risk >= 40:
            overall_risk = "medium"
        else:
            overall_risk = "low"
    else:
        overall_risk = "low"
    
    # Generate alerts
    alerts = generate_alerts(disease_risks, forecast, crop, overall_risk)
    
    # Get preventive measures
    preventive_measures = get_preventive_measures(
        disease_risks[:3],  # Top 3 risky diseases
        prefer_organic,
        land_type
    )
    
    # Get timing recommendations
    timing = get_application_timing(weather_data, current_temp, current_humidity)
    
    return {
        "success": True,
        "timestamp": datetime.now().isoformat(),
        "crop": crop,
        "growth_stage": growth_stage,
        "land_type": land_type,
        "overall_risk_level": overall_risk,
        "overall_risk_score": max(d["risk_score"] for d in disease_risks) if disease_risks else 0,
        "weather_summary": {
            "current": {
                "temperature": current_temp,
                "humidity": current_humidity,
                "rainfall_3h": current_rainfall
            },
            "forecast_risk": forecast_analysis
        },
        "disease_risks": disease_risks[:5],  # Top 5 diseases
        "alerts": alerts,
        "preventive_measures": preventive_measures,
        "application_timing": timing,
        "general_recommendations": get_general_recommendations(overall_risk, prefer_organic)
    }


def get_diseases_for_crop(crop: str) -> Dict[str, Dict]:
    """Get all diseases that can affect the given crop."""
    diseases = {}
    for disease_name, thresholds in THRESHOLDS_DB["disease_thresholds"].items():
        crop_list = [c.lower() for c in thresholds.get("crops", [])]
        if crop.lower() in crop_list:
            diseases[disease_name] = thresholds
    return diseases


def calculate_disease_risk(
    disease_name: str,
    thresholds: Dict,
    current_temp: float,
    current_humidity: int,
    current_rainfall: float,
    forecast_analysis: Dict,
    growth_stage: str
) -> Dict[str, Any]:
    """Calculate risk score for a specific disease based on current and forecast conditions."""
    
    risk_score = 0
    risk_factors = []
    
    # Temperature risk (30 points max)
    temp_range = thresholds.get("temperature", {})
    temp_min = temp_range.get("min", 15)
    temp_max = temp_range.get("max", 35)
    
    if temp_min <= current_temp <= temp_max:
        # Perfect temperature for disease
        temp_score = 30
        risk_factors.append(f"Temperature ({current_temp}°C) is optimal for {disease_name.replace('_', ' ')}")
    elif current_temp < temp_min:
        temp_score = max(0, 30 - (temp_min - current_temp) * 3)
    else:
        temp_score = max(0, 30 - (current_temp - temp_max) * 3)
    
    risk_score += temp_score
    
    # Humidity risk (40 points max)
    humidity_range = thresholds.get("humidity", {})
    humidity_min = humidity_range.get("min", 70)
    humidity_max = humidity_range.get("max", 100)
    
    if current_humidity >= humidity_min:
        if current_humidity <= humidity_max:
            humidity_score = 40
            risk_factors.append(f"Humidity ({current_humidity}%) favors disease development")
        else:
            humidity_score = 30
    elif current_humidity >= humidity_min - 10:
        humidity_score = 20
    else:
        humidity_score = 0
    
    risk_score += humidity_score
    
    # Rainfall risk (20 points max)
    rainfall_threshold = thresholds.get("rainfall", {}).get("trigger_mm_per_week", 30)
    forecast_rainfall = forecast_analysis.get("total_rainfall_mm", 0)
    
    if current_rainfall > 0 or forecast_rainfall > rainfall_threshold:
        rainfall_score = min(20, int(forecast_rainfall / rainfall_threshold * 20))
        if rainfall_score > 10:
            risk_factors.append(f"Expected rainfall ({forecast_rainfall}mm) increases infection risk")
    else:
        rainfall_score = 0
    
    risk_score += rainfall_score
    
    # Growth stage risk (10 points max)
    stages_at_risk = [s.lower() for s in thresholds.get("growth_stages_at_risk", [])]
    stage_normalized = growth_stage.lower().replace(" ", "_")
    
    if stage_normalized in stages_at_risk or any(s in stage_normalized for s in stages_at_risk):
        risk_score += 10
        risk_factors.append(f"Current growth stage is susceptible to {disease_name.replace('_', ' ')}")
    
    # Forecast humidity continuation bonus
    if forecast_analysis.get("high_humidity_days", 0) >= 2:
        risk_score += 10
        risk_factors.append(f"Extended humid conditions expected ({forecast_analysis['high_humidity_days']} days)")
    
    # Get severity from database
    severity = thresholds.get("risk_severity", "medium")
    severity_multiplier = {"low": 0.8, "medium": 1.0, "high": 1.2, "critical": 1.4}
    risk_score = int(risk_score * severity_multiplier.get(severity, 1.0))
    
    # Cap at 100
    risk_score = min(100, risk_score)
    
    # Determine risk level text
    if risk_score >= 70:
        risk_level = "high"
    elif risk_score >= 40:
        risk_level = "medium"
    else:
        risk_level = "low"
    
    return {
        "disease": disease_name.replace("_", " ").title(),
        "disease_key": disease_name,
        "risk_score": risk_score,
        "risk_level": risk_level,
        "severity": severity,
        "onset_days": thresholds.get("onset_days", 5),
        "symptoms": thresholds.get("symptoms", []),
        "risk_factors": risk_factors
    }


def analyze_forecast_risk(forecasts: List[Dict]) -> Dict:
    """Analyze forecast data for disease risk factors."""
    if not forecasts:
        return {
            "days_analyzed": 0,
            "high_humidity_days": 0,
            "total_rainfall_mm": 0,
            "avg_temperature": 25
        }
    
    high_humidity_days = 0
    total_rainfall = 0
    temp_sum = 0
    max_humidity = 0
    
    for f in forecasts:
        humidity = f.get("humidity", {}).get("avg", 50)
        if humidity > 80:
            high_humidity_days += 1
        if humidity > max_humidity:
            max_humidity = humidity
        
        total_rainfall += f.get("rainfall", {}).get("total", 0)
        temp_sum += f.get("temperature", {}).get("avg", 25)
    
    return {
        "days_analyzed": len(forecasts),
        "high_humidity_days": high_humidity_days,
        "max_humidity_percent": max_humidity,
        "total_rainfall_mm": round(total_rainfall, 1),
        "avg_temperature": round(temp_sum / len(forecasts), 1) if forecasts else 25
    }


def generate_alerts(
    disease_risks: List[Dict],
    forecast: List[Dict],
    crop: str,
    overall_risk: str
) -> List[Dict]:
    """Generate weather-based disease alerts."""
    alerts = []
    
    for disease in disease_risks[:3]:  # Top 3 risks
        if disease["risk_level"] in ["high", "medium"]:
            onset = disease.get("onset_days", 5)
            alert = {
                "type": "disease_risk",
                "severity": disease["risk_level"],
                "title": f"⚠️ {disease['disease']} Risk Alert",
                "message": f"High risk of {disease['disease']} in {crop} within next {onset} days due to current weather conditions.",
                "crop": crop,
                "disease": disease["disease"],
                "probability": disease["risk_score"],
                "time_window": f"Next {onset} days",
                "action_required": True,
                "risk_factors": disease.get("risk_factors", [])
            }
            alerts.append(alert)
    
    # Weather-specific alerts
    if forecast:
        total_rain = sum(f.get("rainfall", {}).get("total", 0) for f in forecast[:3])
        if total_rain > 50:
            alerts.append({
                "type": "weather",
                "severity": "high",
                "title": "🌧️ Heavy Rainfall Warning",
                "message": f"Heavy rainfall expected ({total_rain:.0f}mm in next 3 days). Prepare drainage and postpone spraying.",
                "action_required": True
            })
        
        high_humidity_days = sum(1 for f in forecast[:5] if f.get("humidity", {}).get("avg", 0) > 85)
        if high_humidity_days >= 3:
            alerts.append({
                "type": "weather",
                "severity": "medium",
                "title": "💧 Extended High Humidity",
                "message": f"High humidity expected for {high_humidity_days} days. Increased fungal disease risk.",
                "action_required": True
            })
    
    return alerts


def get_preventive_measures(
    top_diseases: List[Dict],
    prefer_organic: bool,
    land_type: str
) -> Dict[str, List[Dict]]:
    """Get preventive measures for top risk diseases."""
    measures = {
        "immediate_actions": [],
        "preventive_sprays": [],
        "cultural_practices": [],
        "monitoring_points": []
    }
    
    for disease in top_diseases:
        disease_key = disease.get("disease_key")
        if disease_key in THRESHOLDS_DB["disease_thresholds"]:
            thresholds = THRESHOLDS_DB["disease_thresholds"][disease_key]
            preventive = thresholds.get("preventive_actions", {})
            
            # Get sprays based on preference
            if prefer_organic:
                sprays = preventive.get("organic", [])[:2]
                alt_sprays = preventive.get("chemical", [])[:1]
            else:
                sprays = preventive.get("chemical", [])[:2]
                alt_sprays = preventive.get("organic", [])[:1]
            
            for spray in sprays:
                measures["preventive_sprays"].append({
                    "disease": disease["disease"],
                    "action": spray.get("action"),
                    "timing": spray.get("timing"),
                    "type": "organic" if prefer_organic else "chemical",
                    "priority": spray.get("priority", 1)
                })
            
            # Add alternative
            for spray in alt_sprays:
                measures["preventive_sprays"].append({
                    "disease": disease["disease"],
                    "action": spray.get("action"),
                    "timing": spray.get("timing"),
                    "type": "chemical" if prefer_organic else "organic",
                    "priority": 3,
                    "note": "Alternative option"
                })
    
    # Add general measures from database
    general = THRESHOLDS_DB.get("general_preventive_measures", {})
    
    measures["cultural_practices"] = general.get("field_management", [])[:4]
    measures["monitoring_points"] = [
        "Check lower leaves daily for early symptoms",
        "Monitor weather forecasts regularly",
        "Inspect plants after rainfall",
        "Look for unusual spots, wilting, or color changes"
    ]
    
    # Add land-type specific advice
    land_modifiers = THRESHOLDS_DB.get("land_type_modifiers", {}).get(land_type, {})
    if land_modifiers.get("special_considerations"):
        measures["land_type_advice"] = {
            "type": land_type,
            "considerations": land_modifiers["special_considerations"],
            "dosage_modifier": land_modifiers.get("dosage_modifier", 1.0),
            "application_method": land_modifiers.get("application_method", "Standard application")
        }
    
    return measures


def get_application_timing(
    weather_data: Dict,
    current_temp: float,
    current_humidity: int
) -> Dict[str, Any]:
    """Get optimal timing for preventive application based on weather."""
    timing_rules = THRESHOLDS_DB.get("application_timing_rules", {})
    
    recommendations = []
    warnings = []
    can_apply = True
    
    # Check wind
    wind_speed = weather_data.get("current_weather", weather_data).get("wind", {}).get("speed", 0)
    if wind_speed > timing_rules.get("wind_conditions", {}).get("max_wind_speed_kmph", 15):
        can_apply = False
        warnings.append(f"⚠️ Wind too high ({wind_speed} km/h) - avoid spraying")
    
    # Check rain forecast
    forecasts = weather_data.get("forecast", {}).get("forecasts", [])
    if forecasts:
        today_rain = forecasts[0].get("rainfall", {}).get("total", 0)
        if today_rain > 5:
            can_apply = False
            warnings.append(f"⚠️ Rain expected today ({today_rain}mm) - product will wash off")
    
    # Check temperature
    if current_temp > timing_rules.get("temperature_timing", {}).get("max_temperature_celsius", 35):
        warnings.append("⚠️ Temperature too high - apply early morning only")
    
    # Check humidity
    if current_humidity > 90:
        warnings.append("⚠️ Humidity very high - reduced spray efficiency")
    
    if can_apply and not warnings:
        status = "optimal"
        message = "Excellent conditions for preventive application"
    elif can_apply:
        status = "acceptable"
        message = "Conditions acceptable with precautions"
    else:
        status = "avoid"
        message = "Postpone application due to weather"
    
    return {
        "status": status,
        "can_apply": can_apply,
        "message": message,
        "optimal_time": "Early morning (6-9 AM) or evening (4-6 PM)",
        "current_conditions": {
            "temperature": current_temp,
            "humidity": current_humidity,
            "wind_speed": wind_speed
        },
        "warnings": warnings,
        "recommendations": recommendations
    }


def get_general_recommendations(risk_level: str, prefer_organic: bool) -> List[str]:
    """Get general recommendations based on risk level."""
    recommendations = []
    
    if risk_level == "high":
        recommendations = [
            "🚨 Implement preventive measures immediately",
            "Apply recommended preventive sprays within 24-48 hours",
            "Increase field monitoring to daily",
            "Prepare drainage systems for potential rain",
            "Remove any infected plant material promptly"
        ]
    elif risk_level == "medium":
        recommendations = [
            "⚠️ Begin preventive spray program",
            "Monitor crop every 2-3 days",
            "Check weather forecasts regularly",
            "Ensure good air circulation in field",
            "Have treatment products ready for immediate use"
        ]
    else:
        recommendations = [
            "✅ Maintain routine monitoring (weekly)",
            "Continue good agricultural practices",
            "Keep preventive products in stock",
            "Document weather patterns for future reference"
        ]
    
    if prefer_organic:
        recommendations.append("🌿 Organic methods are prioritized in recommendations")
    
    return recommendations


# Integration with crops database for common diseases
def get_crop_common_diseases(crop: str) -> List[str]:
    """Get common diseases for a crop from crops_data.json."""
    crops_path = os.path.join(BASE_DIR, "database", "crops_data.json")
    try:
        with open(crops_path, "r") as f:
            crops_db = json.load(f)
        
        for crop_data in crops_db.get("crops", []):
            if crop_data.get("name", "").lower() == crop.lower():
                return crop_data.get("common_diseases", [])
    except Exception:
        pass
    
    return []


# Quick test
if __name__ == "__main__":
    # Test prediction with sample data
    sample_weather = {
        "current_weather": {
            "temperature": {"current": 28},
            "humidity": {"value": 88},
            "rainfall": {"last_3h": 5},
            "wind": {"speed": 8}
        },
        "forecast": {
            "forecasts": [
                {"humidity": {"avg": 85}, "rainfall": {"total": 15}, "temperature": {"avg": 27}},
                {"humidity": {"avg": 90}, "rainfall": {"total": 20}, "temperature": {"avg": 26}},
                {"humidity": {"avg": 82}, "rainfall": {"total": 5}, "temperature": {"avg": 28}}
            ]
        }
    }
    
    result = predict_disease_risk(
        crop="tomato",
        growth_stage="flowering",
        weather_data=sample_weather,
        prefer_organic=True
    )
    
    print(json.dumps(result, indent=2))
