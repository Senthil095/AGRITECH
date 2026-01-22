from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image
import io

from disease_detection import predict_disease
from decision_engine import recommend_pesticides
from groq_llm import get_ai_recommendations, get_fertilizer_recommendations
from models import DetectionResponse, FarmInfo, FertilizerResponse

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/detect-disease", response_model=DetectionResponse)
async def detect_disease(file: UploadFile = File(...)):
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

    return {
        "prediction": prediction,
        "pesticides": pesticides,
        "ai_recommendations": ai_recs
    }


@app.post("/recommend-fertilizer", response_model=FertilizerResponse)
async def recommend_fertilizer(farm_info: FarmInfo):
    """Get AI-powered fertilizer recommendations based on farm information."""
    
    recommendations = get_fertilizer_recommendations(
        crop=farm_info.crop,
        soil_type=farm_info.soil_type,
        area=farm_info.area,
        growth_stage=farm_info.growth_stage,
        prefer_organic=farm_info.prefer_organic
    )
    
    return {
        "farm_info": farm_info,
        "recommendations": recommendations
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
