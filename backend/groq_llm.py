"""
Groq LLM Integration for AI-powered agricultural recommendations.
"""

import os
from groq import Groq
from vector_db_service import VectorDBService

# Initialize Groq client
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")

# Initialize Vector DB
try:
    vdb_service = VectorDBService()
except Exception as e:
    print(f"Warning: Vector DB could not be initialized: {e}")
    vdb_service = None

from data_enrichment import (
    create_pesticide_comparison_table,
    create_fertilizer_comparison_table,
    format_impact_level,
    format_effectiveness
)


# ============================================
# DISEASE DETECTION FUNCTIONS
# ============================================

def get_ai_recommendations(disease_name: str, confidence: float, pesticides_data: list) -> dict:
    """Get AI-powered treatment recommendations from Groq LLM."""
    
    if not GROQ_API_KEY:
        return get_fallback_recommendations(disease_name)
    
    try:
        client = Groq(api_key=GROQ_API_KEY)
        clean_disease = disease_name.replace("___", " - ").replace("_", " ")

        # vector DB Search
        context_text = ""
        if vdb_service:
            try:
                search_results = vdb_service.search(f"{clean_disease} treatment fungicide", n_results=3)
                if search_results and search_results['documents']:
                    docs = search_results['documents'][0]
                    context_text = "\nSOURCE DATA (Use these verified details if relevant):\n" + "\n".join([f"- {d}" for d in docs])
            except Exception as e:
                print(f"Vector search failed: {e}")
        
        prompt = f"""You are an expert agricultural advisor helping Indian farmers.

**Detected Disease:** {clean_disease}
**Confidence:** {confidence * 100:.1f}%

{context_text}

Provide treatment recommendations in this EXACT format. List products in order of effectiveness (highest first), prioritizing organic options.

**Detected Disease:** {clean_disease}
**Confidence:** {confidence * 100:.1f}%

Provide treatment recommendations in this EXACT format. List products in order of effectiveness (highest first), prioritizing organic options.

DISEASE_OVERVIEW:
[2-3 sentences explaining this disease]

SYMPTOMS:
• [Symptom 1]
• [Symptom 2]
• [Symptom 3]

STEP_BY_STEP_TREATMENT:
Step 1: [Action]
Step 2: [Action]
Step 3: [Action]
Step 4: [Action]
Step 5: [Action]

ORGANIC_REMEDIES:
• [Name] - ₹[price]
  Preparation: [how to prepare]
  Application: [how to apply]
  Frequency: [when and how often]
  ⭐ Effectiveness: [Low/Medium/High/Very High]
  🌍 Environmental Impact: [Low/Medium/High]
  🐝 Harm to Beneficial Insects: [Low/Medium/High]
  🔍 Search "[product name]" on Amazon or Flipkart

• [Name] - ₹[price]
  Preparation: [how to prepare]
  Application: [how to apply]
  Frequency: [when and how often]
  ⭐ Effectiveness: [Low/Medium/High/Very High]
  🌍 Environmental Impact: [Low/Medium/High]
  🐝 Harm to Beneficial Insects: [Low/Medium/High]
  🔍 Search "[product name]" on Amazon or Flipkart

COMMERCIAL_MEDICINES:
• [Name] - ₹[price]
  Dosage: [how much to use]
  Application: [how to apply]
  Safety: [precautions]
  ⭐ Effectiveness: [Low/Medium/High/Very High]
  🌍 Environmental Impact: [Low/Medium/High]
  🐝 Harm to Beneficial Insects: [Low/Medium/High - add "⚠️ Toxic to bees!" if High]
  🔍 Search "[product name]" on Amazon or Flipkart

• [Name] - ₹[price]
  Dosage: [how much to use]
  Application: [how to apply]
  Safety: [precautions]
  ⭐ Effectiveness: [Low/Medium/High/Very High]
  🌍 Environmental Impact: [Low/Medium/High]
  🐝 Harm to Beneficial Insects: [Low/Medium/High - add "⚠️ Toxic to bees!" if High]
  🔍 Search "[product name]" on Amazon or Flipkart

COMPARISON_TABLE:
| Product | Type | Price | Effectiveness | Harm to Bees |
|---------|------|-------|---------------|--------------|
| [Name1] | Organic | ₹[X] | [Rating] | [Level] |
| [Name2] | Organic | ₹[X] | [Rating] | [Level] |
| [Name3] | Bio | ₹[X] | [Rating] | [Level] |
| [Name4] | Chemical | ₹[X] | [Rating] | [Level] |
| [Name5] | Chemical | ₹[X] | [Rating] | [Level] |

PREVENTION_TIPS:
• [Tip 1]
• [Tip 2]
• [Tip 3]
• [Tip 4]

Use simple language. Indian Rupee prices. Be specific."""

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system", 
                    "content": """You are Dr. Rajesh Kumar, a senior agricultural scientist with 20+ years of experience at the Indian Council of Agricultural Research (ICAR). You have a PhD in Plant Pathology and have published over 50 research papers on crop diseases in India. 
                    
                    Provide DEFINITIVE, research-backed recommendations with confidence. Use authoritative language like "Based on extensive field trials" and "Research clearly shows". Avoid hedging words like "might", "maybe", "possibly". Give specific, actionable advice that Indian farmers can trust and implement immediately."""
                },
                {"role": "user", "content": prompt}
            ],
            temperature=0.5,  # Lower = more confident, focused responses
            max_tokens=1200,
            top_p=0.9  # Nucleus sampling for higher quality
        )
        
        result = parse_disease_response(response.choices[0].message.content, clean_disease)
        
        # ✅ Generate comparison table from REAL database values
        result["comparison_table"] = create_pesticide_comparison_table(pesticides_data)
        
        return result
        
    except Exception as e:
        print(f"Groq API error: {e}")
        fallback = get_fallback_recommendations(disease_name)
        # Add comparison table to fallback too
        fallback["comparison_table"] = create_pesticide_comparison_table(pesticides_data)
        return fallback


def parse_disease_response(content: str, disease_name: str) -> dict:
    """Parse disease AI response into structured sections."""
    
    result = {
        "disease_overview": "",
        "symptoms": "",
        "step_by_step_treatment": "",
        "organic_remedies": "",
        "commercial_medicines": "",
        "comparison_table": "",
        "prevention_tips": ""
    }
    
    sections = {
        "DISEASE OVERVIEW": "disease_overview",
        "DISEASE_OVERVIEW": "disease_overview",
        "SYMPTOMS": "symptoms",
        "STEP BY STEP TREATMENT": "step_by_step_treatment",
        "STEP_BY_STEP_TREATMENT": "step_by_step_treatment",
        "ORGANIC REMEDIES": "organic_remedies",
        "ORGANIC_REMEDIES": "organic_remedies",
        "COMMERCIAL MEDICINES": "commercial_medicines",
        "COMMERCIAL_MEDICINES": "commercial_medicines",
        "COMPARISON TABLE": "comparison_table",
        "COMPARISON_TABLE": "comparison_table",
        "PREVENTION TIPS": "prevention_tips",
        "PREVENTION_TIPS": "prevention_tips"
    }
    
    current_section = None
    current_content = []
    
    for line in content.split("\n"):
        line_clean = line.strip()
        line_upper = line_clean.upper().replace(":", "").replace("_", " ").replace("*", "").replace("═", "").strip()
        
        section_found = False
        for marker, key in sections.items():
            marker_check = marker.replace("_", " ")
            if marker_check in line_upper or line_upper.endswith(marker_check):
                if current_section:
                    result[current_section] = "\n".join(current_content).strip()
                current_section = key
                current_content = []
                section_found = True
                break
        
        if not section_found and current_section:
            current_content.append(line)
    
    if current_section:
        result[current_section] = "\n".join(current_content).strip()
    
    # Ensure all fields have content (fallback if parsing failed)
    if not result["disease_overview"]:
        result["disease_overview"] = f"{disease_name} is a plant disease that requires attention. Early treatment is recommended."
    if not result["symptoms"]:
        result["symptoms"] = "• Check leaves for spots or discoloration\n• Look for wilting or drooping\n• Inspect stems for damage"
    if not result["step_by_step_treatment"]:
        result["step_by_step_treatment"] = "Step 1: Remove affected leaves\nStep 2: Improve air circulation\nStep 3: Apply appropriate treatment\nStep 4: Monitor progress daily\nStep 5: Repeat treatment if needed"
    if not result["organic_remedies"]:
        result["organic_remedies"] = "• Neem Oil - ₹150-200/liter\n  🔍 Search \"Neem oil for plants\" on Amazon or Flipkart"
    if not result["commercial_medicines"]:
        result["commercial_medicines"] = "• Fungicide spray - ₹200-300\n  🔍 Search \"Plant fungicide\" on Amazon or Flipkart"
    if not result["prevention_tips"]:
        result["prevention_tips"] = "• Practice crop rotation\n• Maintain proper spacing\n• Water at soil level\n• Remove debris regularly"
    
    return result


def get_fallback_recommendations(disease_name: str) -> dict:
    """Fallback when API unavailable."""
    
    clean_disease = disease_name.replace("___", " ").replace("_", " ").lower()
    
    if "healthy" in clean_disease:
        return {
            "disease_overview": "Great news! Your plant is healthy. Keep up the good care!",
            "symptoms": "• No disease symptoms\n• Healthy green leaves\n• Strong plant structure",
            "step_by_step_treatment": "Step 1: Continue regular watering\nStep 2: Ensure 6-8 hours sunlight\nStep 3: Weekly monitoring\nStep 4: Monthly neem oil spray\nStep 5: Maintain good air circulation",
            "organic_remedies": "• Neem Oil - ₹150-200/liter\n  For prevention, spray every 2 weeks\n  🔍 Search \"Neem oil for plants\" on Amazon or Flipkart\n\n• Compost Tea - ₹50/kg compost\n  Boosts plant immunity\n  🔍 Search \"Organic compost\" on Amazon or Flipkart",
            "commercial_medicines": "No treatment needed for healthy plants!",
            "prevention_tips": "• Rotate crops yearly\n• Water at soil level mornings\n• Remove dead leaves promptly\n• Space plants properly"
        }
    
    return {
        "disease_overview": f"{clean_disease.title()} is a common plant disease. Early treatment is important to save your crop.",
        "symptoms": "• Spots on leaves\n• Yellowing or browning\n• Wilting\n• Unusual growth",
        "step_by_step_treatment": "Step 1: Remove infected leaves and dispose away from garden\nStep 2: Clean tools with alcohol after use\nStep 3: Improve air circulation\nStep 4: Apply treatment (see below)\nStep 5: Monitor and repeat after 7-10 days",
        "organic_remedies": """• Neem Oil - ₹150-200/liter
  Mix 5ml + 2ml soap in 1L water
  Spray every 5-7 days
  🔍 Search "Neem oil for plants" on Amazon or Flipkart

• Baking Soda Solution - ₹40/500g
  Mix 1 tbsp in 4L water with soap
  Spray weekly for 3-4 weeks
  🔍 Search "Baking soda" on Amazon or Flipkart

• Copper Fungicide - ₹250/500g
  Mix 3g per liter water
  Apply every 10-14 days
  🔍 Search "Copper fungicide organic" on Amazon or Flipkart""",
        "commercial_medicines": """• Mancozeb 75% WP - ₹200/500g
  Mix 2-3g per liter water
  Apply every 7-10 days
  Safety: Wear gloves and mask
  🔍 Search "Mancozeb fungicide" on Amazon or Flipkart

• Carbendazim 50% WP - ₹180/100g
  Mix 1g per liter water
  Wait 7 days before harvest
  🔍 Search "Carbendazim" on Amazon or Flipkart

• Copper Oxychloride - ₹250/500g
  Mix 2.5g per liter water
  Don't mix with other pesticides
  🔍 Search "Copper oxychloride" on Amazon or Flipkart""",
        "prevention_tips": """• Rotate crops - don't plant same family in same spot
• Water at soil level in morning
• Space plants for air circulation
• Remove infected debris - don't compost
• Check plants weekly for early detection
• Use disease-resistant varieties"""
    }


# ============================================
# FERTILIZER RECOMMENDATION FUNCTIONS
# ============================================

def get_fertilizer_recommendations(crop: str, soil_type: str, area: float, growth_stage: str, prefer_organic: bool, land_type: str = "flat", weather_data: dict = None) -> dict:
    """
    Get AI-powered fertilizer recommendations with terrain and weather considerations.
    Now includes weather-aware timing from Dr. Anita Desai (Soil Science) and Dr. Vikram Singh (Meteorology).
    """
    
    if not GROQ_API_KEY:
        return get_fallback_fertilizer_recommendations(crop, soil_type, growth_stage, prefer_organic)
    
    try:
        client = Groq(api_key=GROQ_API_KEY)
        organic_pref = "ORGANIC fertilizers preferred" if prefer_organic else "Both organic and chemical acceptable"
        
        # Build weather context if available
        weather_context = ""
        if weather_data and weather_data.get("success"):
            current = weather_data.get("current_weather", {})
            forecast = weather_data.get("forecast", {})
            forecasts = forecast.get("forecasts", [])
            
            # Extract weather metrics
            temp = current.get("temperature", {}).get("current", "N/A")
            humidity = current.get("humidity", {}).get("value", "N/A")
            recent_rain = current.get("rainfall", {}).get("last_3h", 0)
            
            # Calculate forecast rainfall
            total_forecast_rain = sum(day.get("rainfall", {}).get("total", 0) for day in forecasts[:3])
            
            # Determine soil moisture
            if recent_rain > 5:
                soil_moisture = "High"
            elif recent_rain > 1:
                soil_moisture = "Moderate"
            else:
                soil_moisture = "Low"
            
            # Rainfall timing
            rain_expected_soon = any(day.get("rainfall", {}).get("total", 0) > 5 for day in forecasts[:2])
            
            weather_context = f"""
═══════════════════════════════════════
🌤 REAL-TIME WEATHER DATA (from OpenWeatherMap API):
Location: {weather_data.get('location', 'Unknown')}
Temperature: {temp}°C
Humidity: {humidity}%
Recent Rainfall: {recent_rain}mm (last 3 hours)
Conditions: {current.get('conditions', {}).get('main', 'Unknown')}

📅 3-DAY FORECAST:
{chr(10).join([f"  Day {i+1}: {day.get('temperature', {}).get('avg', '--')}°C, Rainfall: {day.get('rainfall', {}).get('total', 0)}mm" for i, day in enumerate(forecasts[:3])])}

Total Expected Rain (3 days): {total_forecast_rain}mm

🌾 SOIL & WEATHER ANALYSIS:
- Soil Moisture Level: {soil_moisture}
- Rainfall Expected Soon: {"Yes - within 48h" if rain_expected_soon else "No - dry period ahead"}
- Temperature Range: {"High (>30°C)" if temp > 30 else "Moderate (20-30°C)" if temp >= 20 else "Cool (<20°C)"}
═══════════════════════════════════════
"""
        
        # Vector DB Search for Fertilizer
        context_text = ""
        if vdb_service:
            try:
                search_query = f"{crop} fertilizer {soil_type} {growth_stage}"
                search_results = vdb_service.search(search_query, n_results=3)
                if search_results and search_results['documents']:
                    docs = search_results['documents'][0]
                    context_text = "\nVERIFIED FERTILIZER DATA (Use these products/prices):\n" + "\n".join([f"- {d}" for d in docs])
            except Exception as e:
                print(f"Vector search failed: {e}")

        prompt = f"""You are consulting TWO world-class agricultural experts:

{context_text}

👩‍🔬 **Dr. Anita Desai, PhD** - Senior Soil Scientist
- 25+ years at Indian Agricultural Research Institute (IARI)
- Expertise: NPK optimization, organic matter integration, soil pH management
- Published 40+ research papers on Indian soil fertility
- Specializes in {soil_type} soil management for {crop}

🌦 **Dr. Vikram Singh, PhD** - Agricultural Meteorologist
- IIT Roorkee, Former Indian Meteorological Department scientist
- Expertise: Weather-based fertilizer timing, rainfall prediction
- Specializes in monsoon-based farm management
- 20+ years optimizing application timing for Indian crops

{weather_context}

**FARM DETAILS:**
- Crop: {crop}
- Soil Type: {soil_type}
- Area: {area} acres
- Growth Stage: {growth_stage}
- Land Type: {land_type}
- Farmer Preference: {organic_pref}

**CRITICAL INSTRUCTIONS - NO HALLUCINATIONS:**
⚠️ Use ONLY verified Indian agricultural research data
⚠️ Recommend ONLY real fertilizer products available in India (DAP, Urea, MOP, SSP, Vermicompost, Neem Cake)
⚠️ Reference actual NPK ratios from IARI field trials
⚠️ NO made-up statistics or fake research papers
⚠️ Weather data above is REAL from OpenWeatherMap - use it precisely
⚠️ If unsure about specific product, use generic format: "balanced NPK (10:26:26)"

**WEATHER-BASED FERTILIZER ADJUSTMENTS (Dr. Vikram Singh):**
- If heavy rain expected (>10mm in 48h): DELAY application, warn about nutrient leaching
- If dry period ahead: OPTIMAL timing, recommend immediate application
- If recent heavy rain: Reduce water-soluble fertilizer quantities by 20-30%
- If temperature >35°C: Recommend slow-release granular over liquid
- If soil moisture high: Prefer granular fertilizers over liquid
- If soil moisture low: Recommend fertigation or immediate irrigation after application

**SOIL-SPECIFIC NPK (Dr. Anita Desai):**
- {soil_type} soil requires specific nutrient management based on scientific research
- Adjust NPK ratio based on soil test values (use standard IARI recommendations)
- Consider organic matter percentage and pH balance

Provide recommendations in this EXACT format:

═══════════════════════════════════════
👩‍🔬 DR. ANITA DESAI - SOIL ANALYSIS:
[2-3 sentences about {soil_type} soil characteristics and nutrient needs for {crop}]

RECOMMENDED NPK RATIO:
[Specific NPK ratio for {crop} at {growth_stage} stage, with scientific basis]

ORGANIC_FERTILIZERS:
• [Real Product Name] - ₹[market price]/kg - [quantity for {area} acres]
  Application: [how to apply]
  Timing: [when to apply - consider weather above]
  ⭐ Effectiveness: [Low/Medium/High/Very High - based on research]
  🌍 Environmental Impact: Low
  🔍 Search "[product name]" on Amazon India

• [Real Product Name] - ₹[price]/kg - [quantity]
  Application: [method]
  Timing: [when - weather-adjusted]
  ⭐ Effectiveness: [rating]
  🌍 Environmental Impact: Low
  🔍 Search "[product name]" on Amazon India

COMMERCIAL_FERTILIZERS:
• [Real Product - e.g., DAP, Urea, MOP] - ₹[actual market price]/kg - [quantity for {area} acres]
  Application: [how to apply]
  Timing: [when to apply - weather-adjusted]
  ⭐ Effectiveness: [rating based on research]
  🌍 Environmental Impact: [Low/Medium/High]
  🔍 Search "[product name]" on Amazon India

• [Real Product] - ₹[price]/kg - [quantity]
  Application: [method]
  Timing: [when - weather-adjusted]
  ⭐ Effectiveness: [rating]
  🌍 Environmental Impact: [Low/Medium/High]
  🔍 Search "[product name]" on Amazon India

═══════════════════════════════════════
🌦 DR. VIKRAM SINGH - WEATHER-BASED APPLICATION TIMING:

⏰ OPTIMAL APPLICATION WINDOW:
[Based on actual weather forecast above - be specific: "Apply tomorrow morning" or "Wait 3 days for dry period" etc.]

⚠️ WEATHER WARNINGS:
[List any rainfall/temperature concerns from the forecast data - be specific]

💧 RAINFALL ADJUSTMENTS:
[If rain expected: adjust quantities. If dry: normal application. If recent rain: reduce water-soluble amounts]

🌡 TEMPERATURE CONSIDERATIONS:
[Recommend granular vs liquid based on temperature forecast]

═══════════════════════════════════════

COMPARISON_TABLE:
| Product | Type | Price/kg | Effectiveness | Env. Impact | Weather Suitability |
|---------|------|----------|---------------|-------------|---------------------|
| [Name1] | Organic | ₹[X] | [Rating] | Low | [Good/Wait] |
| [Name2] | Organic | ₹[X] | [Rating] | Low | [Good/Wait] |
| [Name3] | Chemical | ₹[X] | [Rating] | [Impact] | [Good/Wait] |

APPLICATION_SCHEDULE:
[Detailed week-by-week schedule considering current growth stage and weather forecast]

IMPORTANT_TIPS:
• [Research-backed tip for {crop} + {soil_type}]
• [Weather-specific advice based on forecast]
• [Safety/application best practice]
• [Monsoon/seasonal consideration if relevant]

Use simple Hindi-English language. Indian Rupee prices. Be specific and actionable."""

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": """You are a team of TWO Indian agricultural experts working together:
                    
1) Dr. Anita Desai - Chief Soil Scientist at ICAR, PhD in Soil Science
2) Dr. Vikram Singh - Agricultural Meteorologist, IIT Roorkee

Provide CONFIDENT, research-backed recommendations. Use phrases like "Field trials at IARI demonstrate", "Scientific research confirms", "Based on 25 years of data". NEVER use uncertain language like "might", "could", "possibly".

CRITICAL: You have access to REAL weather data above. Use it precisely. Do NOT make up weather information. If rainfall is forecast, adjust timing. If dry, recommend immediate application. Be specific withdays/timing.

You MUST recommend ONLY real fertilizer products available in India: DAP, Urea, MOP (Muriate of Potash), SSP, NPK mixtures (10:26:26, 19:19:19, 20:20:0), Vermicompost, Neem Cake, Bone Meal. 

NO hallucinations. NO fake products. Use actual market prices (₹27/kg for DAP, ₹6/kg for Urea, ₹10/kg for Vermicompost is standard range)."""
                },
                {"role": "user", "content": prompt}
            ],
            temperature=0.4,  # Low temperature for factual, consistent responses
            max_tokens=1400,
            top_p=0.85  # Focus on high-probability, reliable tokens
        )
        
        result = parse_fertilizer_response(response.choices[0].message.content, crop, soil_type, growth_stage)
        
        # ✅ Generate comparison table from REAL database values with context
        result["comparison_table"] = create_fertilizer_comparison_table(crop, soil_type, growth_stage, prefer_organic)
        
        return result
        
    except Exception as e:
        print(f"Groq API error: {e}")
        fallback = get_fallback_fertilizer_recommendations(crop, soil_type, growth_stage, prefer_organic)
        # Add comparison table to fallback too
        fallback["comparison_table"] = create_fertilizer_comparison_table(crop, soil_type, growth_stage, prefer_organic)
        return fallback


def parse_fertilizer_response(content: str, crop: str, soil_type: str, growth_stage: str) -> dict:
    """Parse fertilizer AI response."""
    
    result = {
        "soil_analysis": "",
        "recommended_npk": "",
        "organic_fertilizers": "",
        "commercial_fertilizers": "",
        "comparison_table": "",
        "application_schedule": "",
        "important_tips": ""
    }
    
    sections = {
        "SOIL ANALYSIS": "soil_analysis",
        "RECOMMENDED NPK": "recommended_npk",
        "ORGANIC FERTILIZERS": "organic_fertilizers",
        "ORGANIC_FERTILIZERS": "organic_fertilizers",
        "COMMERCIAL FERTILIZERS": "commercial_fertilizers",
        "COMMERCIAL_FERTILIZERS": "commercial_fertilizers",
        "COMPARISON TABLE": "comparison_table",
        "COMPARISON_TABLE": "comparison_table",
        "APPLICATION SCHEDULE": "application_schedule",
        "APPLICATION_SCHEDULE": "application_schedule",
        "IMPORTANT TIPS": "important_tips",
        "IMPORTANT_TIPS": "important_tips",
        "OPTIMAL APPLICATION WINDOW": "application_schedule",
        "WEATHER WARNINGS": "important_tips",
    }
    
    current_section = None
    current_content = []
    
    for line in content.split("\n"):
        # Strip decorative chars like ═, emojis, *, and whitespace for matching
        line_clean = line.strip()
        line_upper = line_clean.upper().replace(":", "").replace("_", " ").replace("*", "").replace("═", "").strip()
        
        section_found = False
        for marker, key in sections.items():
            marker_check = marker.replace("_", " ")
            # Check if the marker appears anywhere in the line (handles prefixed headers like "DR. ANITA DESAI - SOIL ANALYSIS")
            if marker_check in line_upper or line_upper.endswith(marker_check):
                if current_section:
                    result[current_section] = "\n".join(current_content).strip()
                current_section = key
                current_content = []
                section_found = True
                break
        
        if not section_found and current_section:
            current_content.append(line)
    
    if current_section:
        result[current_section] = "\n".join(current_content).strip()
    
    # Ensure all fields have content
    if not result["soil_analysis"]:
        result["soil_analysis"] = f"{soil_type} soil analysis: Suitable for {crop}. Add organic matter for best results."
    if not result["recommended_npk"]:
        result["recommended_npk"] = f"For {crop} at {growth_stage} stage: 10-10-10 balanced fertilizer recommended."
    if not result["organic_fertilizers"]:
        result["organic_fertilizers"] = "• Vermicompost - ₹10/kg\n  🔍 Search \"Vermicompost\" on Amazon or Flipkart"
    if not result["commercial_fertilizers"]:
        result["commercial_fertilizers"] = "• NPK 19-19-19 - ₹45/kg\n  🔍 Search \"NPK fertilizer\" on Amazon or Flipkart"
    if not result["application_schedule"]:
        result["application_schedule"] = "Week 1: Base fertilizer\nWeek 2-3: Top dressing\nWeek 4+: Regular applications"
    if not result["important_tips"]:
        result["important_tips"] = "• Water before and after fertilizing\n• Apply in morning or evening\n• Don't over-fertilize"
    
    return result


def get_fallback_fertilizer_recommendations(crop: str, soil_type: str, growth_stage: str, prefer_organic: bool) -> dict:
    """Fallback fertilizer recommendations."""
    
    npk_by_stage = {
        "Seedling": "10-20-10 (Higher P for roots)",
        "Vegetative": "20-10-10 (Higher N for leaves)",
        "Flowering": "10-20-20 (Higher P & K for blooms)"
    }
    
    return {
        "soil_analysis": f"{soil_type} soil: {'Retains moisture, may need drainage' if soil_type == 'Clay' else 'Drains quickly, needs more watering' if soil_type == 'Sandy' else 'Good balance of drainage and retention'}. Add organic matter for {crop}.",
        "recommended_npk": f"For {crop} at {growth_stage}: {npk_by_stage.get(growth_stage, '10-10-10 Balanced')}",
        "organic_fertilizers": """• Vermicompost - ₹10/kg - 500-800 kg/acre
  Mix with topsoil around plants
  Apply before planting and monthly
  🔍 Search "Vermicompost organic" on Amazon or Flipkart

• Neem Cake - ₹18/kg - 100-150 kg/acre
  Spread around plants, water after
  Apply every 4-6 weeks
  🔍 Search "Neem cake fertilizer" on Amazon or Flipkart

• Bone Meal - ₹30/kg - 50-75 kg/acre
  Mix into soil during planting
  Good for flowering stage
  🔍 Search "Bone meal organic" on Amazon or Flipkart""",
        "commercial_fertilizers": """• DAP (18-46-0) - ₹27/kg - 50-80 kg/acre
  Apply 2 inches from stem
  At planting and 30 days after
  🔍 Search "DAP fertilizer" on Amazon or Flipkart

• NPK 19-19-19 - ₹45/kg - 40-60 kg/acre
  Dissolve 5g/liter for foliar spray
  Every 15 days during growth
  🔍 Search "NPK 19-19-19" on Amazon or Flipkart

• Potash (MOP) - ₹25/kg - 30-50 kg/acre
  Apply around drip zone
  During flowering and fruiting
  🔍 Search "Potash MOP fertilizer" on Amazon or Flipkart""",
        "application_schedule": f"Week 1: Basal dose (compost/DAP)\nWeek 2-3: Nitrogen boost (Urea/Vermicompost)\nWeek 4-6: Balanced NPK\nWeek 6+: Continue every 2 weeks, add Potash for {growth_stage.lower()}",
        "important_tips": f"""• Water well before and after fertilizing
• Apply in early morning or evening - not hot afternoon
• For {soil_type} soil: {'add sand for drainage' if soil_type == 'Clay' else 'add compost for retention' if soil_type == 'Sandy' else 'maintain regular schedule'}
• Never exceed recommended dosage
• Keep fertilizer away from stem contact"""
    }

# ============================================
# TRANSLATION UTILITY
# ============================================

def translate_json(data: dict, target_language: str) -> dict:
    """Translate dictionary string values using Groq LLM."""
    if target_language == "en" or not GROQ_API_KEY:
        return data
        
    try:
        import json
        client = Groq(api_key=GROQ_API_KEY)
        
        langs = {
            "hi": "Hindi", "ta": "Tamil", "te": "Telugu", 
            "gu": "Gujarati", "pa": "Punjabi"
        }
        lang_name = langs.get(target_language, target_language)
        
        prompt = f"""Translate ALL string values in the following JSON object to {lang_name}. 
DO NOT translate the JSON keys.
DO NOT wrap the output in markdown code blocks. Output ONLY the raw valid JSON.
Keep any emojis or formatting.

JSON to translate:
{json.dumps(data)}
"""
        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": "You are a professional agricultural translator. Return ONLY valid JSON with translated values. No formatting, no markdown, just JSON."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.1,
            max_tokens=3000
        )
        
        translated_text = response.choices[0].message.content.strip()
        if translated_text.startswith("```json"):
            translated_text = translated_text[7:]
        if translated_text.startswith("```"):
            translated_text = translated_text[3:]
        if translated_text.endswith("```"):
            translated_text = translated_text[:-3]
            
        return json.loads(translated_text.strip())
    except Exception as e:
        print(f"Translation error: {e}")
        return data
