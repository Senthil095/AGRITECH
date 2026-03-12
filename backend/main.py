from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import io

from disease_detection import predict_disease
from decision_engine import recommend_pesticides
from groq_llm import get_ai_recommendations, get_fertilizer_recommendations, translate_json
from models import DetectionResponse, FarmInfo, FertilizerResponse, DiseaseRiskRequest
from weather_service import get_current_weather, get_weather_forecast, get_weather_summary, check_spray_timing, get_weather_by_coordinates
from disease_risk_predictor import predict_disease_risk

# NEW: Extension module imports (additive features)
from pest_risk_predictor import predict_pest_risk
from yield_impact_estimator import estimate_yield_loss
from economic_impact_calculator import calculate_economic_impact
from historical_weather_analyzer import analyze_historical_deviation

app = FastAPI(
    title="AgriTech AI API",
    description="Predictive and preventive smart farming assistant",
    version="2.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/detect-disease", response_model=DetectionResponse)
async def detect_disease(file: UploadFile = File(...), language: str = Form("en")):
    image_bytes = await file.read()
    image = Image.open(io.BytesIO(image_bytes)).convert("RGB")

    prediction = predict_disease(image)
    pesticides = recommend_pesticides(prediction["disease"])
    
    # Get AI-powered recommendations from Groq
    ai_recs = get_ai_recommendations(
        disease_name=prediction["disease"],
        confidence=prediction["confidence"],
        pesticides_data=pesticides
    )

    response_data = {
        "prediction": prediction,
        "pesticides": pesticides,
        "ai_recommendations": ai_recs
    }
    
    if language != "en":
        response_data = translate_json(response_data, language)
        
    return response_data


@app.post("/recommend-fertilizer", response_model=FertilizerResponse)
async def recommend_fertilizer(farm_info: FarmInfo):
    """
    Get AI-powered fertilizer recommendations based on farm information.
    Now includes weather-aware recommendations when location is provided.
    
    Supports:
    - GPS coordinates (latitude/longitude) for <1km precision
    - City/Pincode for general area weather
    - No location for weather-agnostic recommendations
    """
    
    # Fetch weather data if location provided
    weather_data = None
    location_display = None
    
    if farm_info.latitude is not None and farm_info.longitude is not None:
        # GPS coordinates provided - hyperlocal weather
        weather_data = get_weather_by_coordinates(farm_info.latitude, farm_info.longitude)
        location_display = f"GPS: {farm_info.latitude:.4f}, {farm_info.longitude:.4f}"
    elif farm_info.location:
        # Text location provided - area weather
        weather_data = get_weather_summary(farm_info.location)
        location_display = farm_info.location
    
    # Get AI recommendations (now with weather context)
    recommendations = get_fertilizer_recommendations(
        crop=farm_info.crop,
        soil_type=farm_info.soil_type,
        area=farm_info.area,
        growth_stage=farm_info.growth_stage,
        prefer_organic=farm_info.prefer_organic,
        land_type=farm_info.land_type or "flat",
        weather_data=weather_data  # NEW: Weather context for timing/adjustments
    )
    
    response_data = {
        "farm_info": farm_info,
        "recommendations": recommendations
    }
    
    # Add weather context if available
    if weather_data:
        response_data["weather_context"] = {
            "location": location_display,
            "success": weather_data.get("success", False),
            "current_conditions": weather_data.get("current_weather", {})
        }
        
    if farm_info.language != "en":
        response_data = translate_json(response_data, farm_info.language)
    
    return response_data


@app.get("/crops/{crop_name}")
async def get_crop_info(crop_name: str):
    """Get crop information including growth stages and common diseases."""
    import json
    import os
    
    # Load crops data
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    CROPS_DATA_PATH = os.path.join(BASE_DIR, "database", "crops_data.json")
    
    with open(CROPS_DATA_PATH, "r", encoding="utf-8") as f:
        crops_data = json.load(f)
    
    # Normalize crop name (case-insensitive)
    crop_key = crop_name.lower()
    
    if crop_key not in crops_data.get("crops", {}):
        return {
            "error": f"Crop '{crop_name}' not found",
            "available_crops": list(crops_data.get("crops", {}).keys())
        }
    
    crop_info = crops_data["crops"][crop_key]
    
    # Format common diseases for display
    common_diseases = crop_info.get("common_diseases", [])
    formatted_diseases = [d.replace("_", " ").title() for d in common_diseases]
    
    # Format growth stages for display
    growth_stages = crop_info.get("growth_stages", [])
    formatted_stages = [s.replace("_", " ").title() for s in growth_stages]
    
    return {
        "crop_name": crop_name.title(),
        "growth_stages": formatted_stages,
        "common_diseases": formatted_diseases,
        "soil_preference": crop_info.get("soil_preference", []),
        "water_requirement": crop_info.get("water_requirement", "medium"),
        "sowing_season": crop_info.get("sowing_season", [])
    }


# ==========================================
# NEW: Weather and Predictive Endpoints
# ==========================================

@app.get("/weather/{location}")
async def get_weather(location: str):
    """
    Get current weather and 5-day forecast for a location.
    Supports Indian city names and pincodes.
    
    Example: /weather/Chennai or /weather/600001
    """
    weather_data = get_weather_summary(location)
    return weather_data


@app.post("/predict-disease-risk")
async def predict_risk(request: DiseaseRiskRequest):
    """
    Predict disease risk based on weather conditions, crop, and growth stage.
    This is a PREVENTIVE feature - predicts risk BEFORE symptoms appear.
    
    Supports two location methods:
    1. GPS Coordinates (latitude + longitude) - Most precise (<1km accuracy)
    2. City/Pincode (location string) - Good fallback (~5-10km accuracy)
    
    Returns:
    - Overall risk level (low/medium/high)
    - Probable diseases with risk scores
    - Weather-based alerts
    - Preventive measures (organic-first)
    - Application timing recommendations
    """
    # Determine location method and fetch weather
    if request.latitude is not None and request.longitude is not None:
        # GPS coordinates provided - use for hyperlocal precision
        weather_data = get_weather_by_coordinates(request.latitude, request.longitude)
        location_display = f"GPS: {request.latitude:.4f}, {request.longitude:.4f}"
    elif request.location:
        # Text location (city/pincode) provided
        weather_data = get_weather_summary(request.location)
        location_display = request.location
    else:
        # No location provided at all
        return {
            "success": False,
            "error": "Please provide either GPS coordinates (latitude/longitude) or location (city/pincode)"
        }
    
    # Predict disease risk
    prediction = predict_disease_risk(
        crop=request.crop,
        growth_stage=request.growth_stage,
        weather_data=weather_data,
        prefer_organic=request.prefer_organic,
        land_type=request.land_type
    )
    
    # Add location context
    prediction["location"] = location_display
    prediction["weather_data"] = weather_data
    
    # Add location method info
    if request.latitude is not None and request.longitude is not None:
        prediction["location_method"] = "gps"
        prediction["precision"] = "high"  # <1km
    else:
        prediction["location_method"] = "text"
        prediction["precision"] = "medium"  # ~5-10km
        
    if request.language != "en":
        prediction = translate_json(prediction, request.language)
    
    return prediction


@app.get("/alerts/{crop}/{location}")
async def get_alerts(crop: str, location: str, growth_stage: str = "vegetative"):
    """
    Get weather-based disease alerts for a specific crop and location.
    
    Returns alerts like:
    - "High risk of Powdery Mildew in next 5 days due to >85% humidity"
    - Time-bound, crop-specific warnings
    """
    # Get weather data
    weather_data = get_weather_summary(location)
    
    # Get disease risk prediction
    prediction = predict_disease_risk(
        crop=crop,
        growth_stage=growth_stage,
        weather_data=weather_data,
        prefer_organic=True
    )
    
    return {
        "crop": crop,
        "location": location,
        "overall_risk": prediction.get("overall_risk_level", "low"),
        "alerts": prediction.get("alerts", []),
        "weather_summary": weather_data.get("risk_analysis", {})
    }


@app.get("/spray-timing/{location}")
async def get_spray_timing(location: str):
    """
    Check if current weather is suitable for spraying pesticides/fertilizers.
    
    Returns:
    - Whether it's safe to spray
    - Optimal timing suggestions
    - Weather-based warnings
    """
    timing = check_spray_timing(location)
    return timing


@app.get("/land-types")
async def get_land_types():
    """Get available land type options with dosage modifiers."""
    import json
    import os
    
    BASE_DIR = os.path.dirname(os.path.abspath(__file__))
    THRESHOLDS_PATH = os.path.join(BASE_DIR, "database", "disease_risk_thresholds.json")
    
    with open(THRESHOLDS_PATH, "r") as f:
        data = json.load(f)
    
    return {
        "land_types": data.get("land_type_modifiers", {})
    }


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "version": "2.0.0"}


# ==========================================
# NEW: Extension Feature Endpoints (Additive)
# ==========================================

@app.post("/predict-pest-risk")
async def predict_pest_risk_endpoint(request: DiseaseRiskRequest):
    """
    Predict pest risk using rule-based weather thresholds (NO ML).
    Similar to disease risk but for pest pressure.
    
    Supports GPS coordinates or city/pincode location.
    Returns pest risk levels with preventive measures.
    """
    # Fetch weather data (same logic as disease risk)
    if request.latitude is not None and request.longitude is not None:
        weather_data = get_weather_by_coordinates(request.latitude, request.longitude)
        location_display = f"GPS: {request.latitude:.4f}, {request.longitude:.4f}"
    elif request.location:
        weather_data = get_weather_summary(request.location)
        location_display = request.location
    else:
        return {
            "success": False,
            "error": "Please provide either GPS coordinates or location"
        }
    
    # Predict pest risk
    prediction = predict_pest_risk(
        crop=request.crop,
        growth_stage=request.growth_stage,
        weather_data=weather_data,
        prefer_organic=request.prefer_organic,
        soil_type=request.soil_type
    )
    
    # Add location context
    prediction["location"] = location_display
    prediction["weather_data"] = weather_data
    
    # OPTIONAL: Add yield impact if available
    if prediction.get("success") and prediction.get("pest_predictions"):
        top_pest = prediction["pest_predictions"][0]
        yield_impact = estimate_yield_loss(
            crop=request.crop,
            risk_type="pest",
            risk_name=top_pest["pest_name"],
            growth_stage=request.growth_stage,
            risk_level=top_pest["risk_level"]
        )
        if yield_impact and yield_impact.get("success"):
            prediction["yield_impact"] = yield_impact
            
    if request.language != "en":
        prediction = translate_json(prediction, request.language)
    
    return prediction


@app.post("/calculate-economic-impact")
async def calculate_economic_impact_endpoint(
    crop: str,
    area_acres: float,
    min_yield_loss_percent: float,
    max_yield_loss_percent: float,
    preventive_action: str = None
):
    """
    Calculate economic impact of yield loss in monetary terms (₹).
    
    Args:
        crop: Crop name
        area_acres: Cultivated area
        min_yield_loss_percent: Minimum expected yield loss %
        max_yield_loss_percent: Maximum expected yield loss %
        preventive_action: Optional preventive action type
    
    Returns:
        Economic impact with potential loss, preventive cost, and ROI
    """
    result = calculate_economic_impact(
        crop=crop,
        area_acres=area_acres,
        yield_loss_percent_range=(min_yield_loss_percent, max_yield_loss_percent),
        preventive_action_type=preventive_action
    )
    
    return result


@app.get("/historical-weather-comparison/{location}")
async def get_historical_comparison(location: str):
    """
    Compare current weather against historical seasonal averages.
    
    Args:
        location: City or region name
    
    Returns:
        Temperature/humidity deviations and risk insights
    """
    # Get current weather
    weather_data = get_weather_summary(location)
    
    if not weather_data.get("success"):
        return {
            "success": False,
            "message": "Unable to fetch current weather"
        }
    
    current_weather = weather_data.get("current_weather", {})
    
    # Analyze historical deviation
    result = analyze_historical_deviation(location, current_weather)
    
    return result



if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8050)

