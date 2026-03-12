from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class DiseasePrediction(BaseModel):
    disease: str  # Full label like "Tomato___Early_Blight"
    crop_type: str  # Extracted: "Tomato", "Potato", etc.
    disease_name: str  # Extracted: "Early Blight"
    confidence: float

class PesticideRecommendation(BaseModel):
    name: str
    type: str
    dosage: str
    frequency: str
    environmental_impact: str

class AIRecommendation(BaseModel):
    disease_overview: Optional[str] = None
    symptoms: Optional[str] = None
    step_by_step_treatment: Optional[str] = None
    organic_remedies: Optional[str] = None
    commercial_medicines: Optional[str] = None
    comparison_table: Optional[str] = None
    prevention_tips: Optional[str] = None

class DetectionResponse(BaseModel):
    prediction: DiseasePrediction
    pesticides: List[PesticideRecommendation]
    ai_recommendations: Optional[AIRecommendation] = None


# Fertilizer Models
class FarmInfo(BaseModel):
    crop: str
    soil_type: str
    area: float
    growth_stage: str
    prefer_organic: bool
    land_type: Optional[str] = "flat"  # flat, sloped, terrace
    # Location support for weather-aware recommendations
    location: Optional[str] = None  # City/Pincode (optional if GPS provided)
    latitude: Optional[float] = None  # GPS latitude
    longitude: Optional[float] = None  # GPS longitude
    language: Optional[str] = "en"  # requested language

class FertilizerRecommendation(BaseModel):
    soil_analysis: str
    recommended_npk: str
    organic_fertilizers: str
    commercial_fertilizers: str
    comparison_table: str
    application_schedule: str
    important_tips: str

class FertilizerResponse(BaseModel):
    farm_info: FarmInfo
    recommendations: FertilizerRecommendation
    weather_context: Optional[Dict[str, Any]] = None


# ==========================================
# NEW: Weather and Disease Risk Models
# ==========================================

class WeatherRequest(BaseModel):
    location: str  # City name or pincode

class CurrentWeather(BaseModel):
    temperature: float
    humidity: int
    wind_speed: float
    conditions: str
    rainfall_3h: float

class DailyForecast(BaseModel):
    date: str
    day_name: str
    temp_min: float
    temp_max: float
    temp_avg: float
    humidity_avg: int
    rainfall_total: float
    conditions: str

class WeatherResponse(BaseModel):
    success: bool
    location: str
    current: Optional[CurrentWeather] = None
    forecasts: Optional[List[DailyForecast]] = None
    error: Optional[str] = None


# Disease Risk Prediction Models
class DiseaseRiskRequest(BaseModel):
    crop: str
    growth_stage: str
    location: Optional[str] = None  # City/Pincode (optional if GPS provided)
    latitude: Optional[float] = None  # GPS latitude
    longitude: Optional[float] = None  # GPS longitude
    prefer_organic: bool = True
    land_type: str = "flat"
    soil_type: Optional[str] = None  # clay, sandy, loamy, black, red, alluvial
    language: Optional[str] = "en"  # requested language

class DiseaseRisk(BaseModel):
    disease: str
    risk_score: int
    risk_level: str  # low, medium, high
    severity: str
    onset_days: int
    symptoms: List[str]
    risk_factors: List[str]

class Alert(BaseModel):
    type: str  # disease_risk, weather
    severity: str  # low, medium, high
    title: str
    message: str
    action_required: bool

class PreventiveMeasure(BaseModel):
    disease: str
    action: str
    timing: str
    type: str  # organic, chemical
    priority: int

class ApplicationTiming(BaseModel):
    status: str  # optimal, acceptable, avoid
    can_apply: bool
    message: str
    optimal_time: str
    warnings: List[str]

class DiseaseRiskResponse(BaseModel):
    success: bool
    timestamp: str
    crop: str
    growth_stage: str
    land_type: str
    overall_risk_level: str
    overall_risk_score: int
    weather_summary: Dict[str, Any]
    disease_risks: List[DiseaseRisk]
    alerts: List[Alert]
    preventive_measures: Dict[str, Any]
    application_timing: ApplicationTiming
    general_recommendations: List[str]
