import requests
import json

# Test disease risk prediction API
url = "http://127.0.0.1:8000/predict-disease-risk"
payload = {
    "crop": "Tomato",
    "growth_stage": "vegetative",
    "location": "600001",
    "prefer_organic": True,
    "land_type": "flat"
}

print("Testing Disease Risk Prediction API...")
print(f"Requesting: {url}")

try:
    response = requests.post(url, json=payload)
    print(f"Status Code: {response.status_code}")
    
    data = response.json()
    
    # Save to file
    with open("api_response.json", "w") as f:
        json.dump(data, f, indent=2)
    
    print("✅ Response saved to api_response.json")
    print(f"\nQuick Summary:")
    print(f"  - Overall Risk: {data.get('overall_risk_level', 'N/A')}")
    print(f"  - Risk Score: {data.get('overall_risk_score', 'N/A')}/100")
    
    weather = data.get('weather_data', {})
    current = weather.get('current_weather', {})
    print(f"  - Location: {current.get('location', 'N/A')}")
    print(f"  - Temperature: {current.get('temperature', {}).get('current', 'N/A')}°C")
    print(f"  - Humidity: {current.get('humidity', {}).get('value', 'N/A')}%")
    
except Exception as e:
    print(f"❌ Error: {e}")

