from pydantic import BaseModel
from typing import List, Optional

class DiseasePrediction(BaseModel):
    disease: str
    confidence: float

class PesticideRecommendation(BaseModel):
    name: str
    type: str
    dosage: str
    frequency: str
    environmental_impact: str

class AIRecommendation(BaseModel):
    disease_overview: str
    symptoms: str
    step_by_step_treatment: str
    organic_remedies: str
    commercial_medicines: str
    prevention_tips: str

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

class FertilizerRecommendation(BaseModel):
    soil_analysis: str
    recommended_npk: str
    organic_fertilizers: str
    commercial_fertilizers: str
    application_schedule: str
    important_tips: str

class FertilizerResponse(BaseModel):
    farm_info: FarmInfo
    recommendations: FertilizerRecommendation
