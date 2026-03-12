"""
Test script for new AGRITECH API features
Run this to see pest risk prediction, economic impact, and historical comparison
"""

import requests
import json

BASE_URL = "http://127.0.0.1:8050"

print("=" * 60)
print("TESTING NEW AGRITECH API FEATURES")
print("=" * 60)

# Test 1: Pest Risk Prediction
print("\n1. PEST RISK PREDICTION")
print("-" * 60)
pest_request = {
    "crop": "rice",
    "growth_stage": "tillering",
    "location": "Chennai",
    "prefer_organic": True
}

response = requests.post(f"{BASE_URL}/predict-pest-risk", json=pest_request)
if response.status_code == 200:
    data = response.json()
    print(f"✅ Overall Risk: {data.get('overall_risk_level', 'N/A').upper()}")
    print(f"📊 Total Pests Assessed: {data.get('total_pests_assessed', 0)}")
    
    if data.get('pest_predictions'):
        print("\nTop Pest Risks:")
        for pest in data['pest_predictions'][:3]:
            print(f"  • {pest['common_name']}: {pest['risk_level'].upper()} ({pest['risk_score']}/100)")
            if pest['risk_factors']:
                print(f"    - {pest['risk_factors'][0]}")
else:
    print(f"❌ Error: {response.status_code}")

# Test 2: Economic Impact Calculator
print("\n2. ECONOMIC IMPACT CALCULATION")
print("-" * 60)
economic_params = {
    "crop": "rice",
    "area_acres": 5,
    "min_yield_loss_percent": 15,
    "max_yield_loss_percent": 30,
    "preventive_action": "organic_spray"
}

response = requests.post(f"{BASE_URL}/calculate-economic-impact", params=economic_params)
if response.status_code == 200:
    data = response.json()
    if data.get('success'):
        print(f"💰 Potential Loss: ₹{data['potential_loss_inr']['min']:,.0f} - ₹{data['potential_loss_inr']['max']:,.0f}")
        print(f"💵 Prevention Cost: ₹{data['preventive_cost_inr']:,.0f}")
        print(f"✅ Net Savings: ₹{data['net_savings_inr']['min']:,.0f} - ₹{data['net_savings_inr']['max']:,.0f}")
        print(f"📈 ROI: {data['roi_percent']:.1f}%")
        print(f"💡 {data.get('recommendation', '')}")
else:
    print(f"❌ Error: {response.status_code}")

# Test 3: Historical Weather Comparison
print("\n3. HISTORICAL WEATHER COMPARISON")
print("-" * 60)
response = requests.get(f"{BASE_URL}/historical-weather-comparison/Chennai")
if response.status_code == 200:
    data = response.json()
    if data.get('success'):
        print(f"📍 Region: {data['region']}")
        print(f"📅 Month: {data['month'].title()}")
        print(f"🌡️  Temperature Deviation: {data['temperature_deviation']}")
        print(f"💧 Humidity Deviation: {data['humidity_deviation']}")
        print("\n🔍 Risk Insights:")
        for insight in data.get('risk_insights', []):
            print(f"  • {insight}")
else:
    print(f"❌ Error: {response.status_code}")

print("\n" + "=" * 60)
print("✅ Testing Complete!")
print("=" * 60)
