"""
Groq LLM Integration for AI-powered agricultural recommendations.
"""

import os
from groq import Groq

# Initialize Groq client
GROQ_API_KEY = os.getenv("GROQ_API_KEY")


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
        
        prompt = f"""You are an expert agricultural advisor helping Indian farmers.

**Detected Disease:** {clean_disease}
**Confidence:** {confidence * 100:.1f}%

Provide treatment recommendations in this EXACT format:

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
  🔍 Search "[product name]" on Amazon or Flipkart

• [Name] - ₹[price]
  Preparation: [how to prepare]
  Application: [how to apply]
  Frequency: [when and how often]
  🔍 Search "[product name]" on Amazon or Flipkart

COMMERCIAL_MEDICINES:
• [Name] - ₹[price]
  Dosage: [how much to use]
  Application: [how to apply]
  Safety: [precautions]
  🔍 Search "[product name]" on Amazon or Flipkart

• [Name] - ₹[price]
  Dosage: [how much to use]
  Application: [how to apply]
  Safety: [precautions]
  🔍 Search "[product name]" on Amazon or Flipkart

PREVENTION_TIPS:
• [Tip 1]
• [Tip 2]
• [Tip 3]
• [Tip 4]

Use simple language. Indian Rupee prices. Be specific."""

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": "You are an Indian agricultural expert. Give practical farming advice."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=1200
        )
        
        return parse_disease_response(response.choices[0].message.content, clean_disease)
        
    except Exception as e:
        print(f"Groq API error: {e}")
        return get_fallback_recommendations(disease_name)


def parse_disease_response(content: str, disease_name: str) -> dict:
    """Parse disease AI response into structured sections."""
    
    result = {
        "disease_overview": "",
        "symptoms": "",
        "step_by_step_treatment": "",
        "organic_remedies": "",
        "commercial_medicines": "",
        "prevention_tips": ""
    }
    
    sections = {
        "DISEASE_OVERVIEW": "disease_overview",
        "SYMPTOMS": "symptoms",
        "STEP_BY_STEP_TREATMENT": "step_by_step_treatment",
        "ORGANIC_REMEDIES": "organic_remedies",
        "COMMERCIAL_MEDICINES": "commercial_medicines",
        "PREVENTION_TIPS": "prevention_tips"
    }
    
    current_section = None
    current_content = []
    
    for line in content.split("\n"):
        line_upper = line.strip().upper().replace(":", "").replace("_", " ")
        
        section_found = False
        for marker, key in sections.items():
            marker_check = marker.replace("_", " ")
            if line_upper.startswith(marker_check) or line_upper == marker_check:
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

def get_fertilizer_recommendations(crop: str, soil_type: str, area: float, growth_stage: str, prefer_organic: bool) -> dict:
    """Get AI-powered fertilizer recommendations."""
    
    if not GROQ_API_KEY:
        return get_fallback_fertilizer_recommendations(crop, soil_type, growth_stage, prefer_organic)
    
    try:
        client = Groq(api_key=GROQ_API_KEY)
        organic_pref = "ORGANIC fertilizers preferred" if prefer_organic else "Both organic and chemical acceptable"
        
        prompt = f"""You are an Indian agricultural expert helping farmers.

**Farm Details:**
- Crop: {crop}
- Soil: {soil_type}
- Area: {area} acres
- Stage: {growth_stage}
- Preference: {organic_pref}

Provide fertilizer recommendations in this EXACT format:

SOIL_ANALYSIS:
[2-3 sentences about this soil type and what it needs]

RECOMMENDED_NPK:
[Recommended NPK ratio for this crop and stage]

ORGANIC_FERTILIZERS:
• [Name] - ₹[price]/kg - [quantity for {area} acres]
  How to use: [application method]
  When to apply: [timing]
  🔍 Search "[product name]" on Amazon or Flipkart

• [Name] - ₹[price]/kg - [quantity]
  How to use: [application method]
  When to apply: [timing]
  🔍 Search "[product name]" on Amazon or Flipkart

COMMERCIAL_FERTILIZERS:
• [Name] - ₹[price]/kg - [quantity for {area} acres]
  How to use: [application method]
  When to apply: [timing]
  🔍 Search "[product name]" on Amazon or Flipkart

• [Name] - ₹[price]/kg - [quantity]
  How to use: [application method]
  When to apply: [timing]
  🔍 Search "[product name]" on Amazon or Flipkart

APPLICATION_SCHEDULE:
Week 1: [what to apply]
Week 2-3: [what to apply]
Week 4+: [ongoing schedule]

IMPORTANT_TIPS:
• [Tip 1 for {crop}]
• [Tip 2 for {soil_type} soil]
• [Tip 3 about application]
• [Tip 4 about safety]

Use simple language. Indian Rupee prices."""

        response = client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": "You are an Indian agricultural expert. Give practical farming advice."},
                {"role": "user", "content": prompt}
            ],
            temperature=0.7,
            max_tokens=1200
        )
        
        return parse_fertilizer_response(response.choices[0].message.content, crop, soil_type, growth_stage)
        
    except Exception as e:
        print(f"Groq API error: {e}")
        return get_fallback_fertilizer_recommendations(crop, soil_type, growth_stage, prefer_organic)


def parse_fertilizer_response(content: str, crop: str, soil_type: str, growth_stage: str) -> dict:
    """Parse fertilizer AI response."""
    
    result = {
        "soil_analysis": "",
        "recommended_npk": "",
        "organic_fertilizers": "",
        "commercial_fertilizers": "",
        "application_schedule": "",
        "important_tips": ""
    }
    
    sections = {
        "SOIL_ANALYSIS": "soil_analysis",
        "RECOMMENDED_NPK": "recommended_npk",
        "ORGANIC_FERTILIZERS": "organic_fertilizers",
        "COMMERCIAL_FERTILIZERS": "commercial_fertilizers",
        "APPLICATION_SCHEDULE": "application_schedule",
        "IMPORTANT_TIPS": "important_tips"
    }
    
    current_section = None
    current_content = []
    
    for line in content.split("\n"):
        line_upper = line.strip().upper().replace(":", "").replace("_", " ")
        
        section_found = False
        for marker, key in sections.items():
            marker_check = marker.replace("_", " ")
            if line_upper.startswith(marker_check) or line_upper == marker_check:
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
