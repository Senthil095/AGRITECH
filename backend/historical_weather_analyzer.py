"""
Historical Weather Analyzer Module
Compares current/forecasted weather against historical seasonal averages.
This module is ADDITIVE - does not modify existing weather service logic.
"""

import json
import os
from datetime import datetime
from typing import Dict, Optional, Any

# Load historical data
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
HISTORICAL_DATA_PATH = os.path.join(BASE_DIR, "database", "historical_weather_data.json")

# Cache loaded data
_historical_data_cache = None


def _load_historical_data() -> Dict:
    """Load historical weather data from JSON file."""
    global _historical_data_cache
    
    if _historical_data_cache is None:
        try:
            with open(HISTORICAL_DATA_PATH, "r", encoding="utf-8") as f:
                _historical_data_cache = json.load(f)
        except FileNotFoundError:
            return {"regions": {}, "region_mapping": {}}
        except json.JSONDecodeError:
            return {"regions": {}, "region_mapping": {}}
    
    return _historical_data_cache


def _get_region_for_location(location: str) -> Optional[str]:
    """Map location string to a region."""
    data = _load_historical_data()
    region_mapping = data.get("region_mapping", {})
    
    # Normalize location
    location_lower = location.lower().strip()
    
    # Direct lookup
    if location_lower in region_mapping:
        return region_mapping[location_lower]
    
    # Partial match
    for key, region in region_mapping.items():
        if key in location_lower or location_lower in key:
            return region
    
    return None


def _get_current_month() -> str:
    """Get current month name in lowercase."""
    return datetime.now().strftime("%B").lower()


def analyze_historical_deviation(location: str, current_weather: Dict) -> Optional[Dict[str, Any]]:
    """
    Compare current weather against historical seasonal averages.
    
    Args:
        location: Location name (city, state, or region)
        current_weather: Current weather data dict with:
            - temperature: float
            - humidity: float  
            - rainfall_3h: float (optional)
    
    Returns:
        Dict with deviation analysis or None if data unavailable
        {
            "success": bool,
            "region": str,
            "month": str,
            "temperature_deviation": str,
            "humidity_deviation": str,
            "rainfall_deviation": str (optional),
            "risk_insights": [str],
            "data_source": str
        }
    """
    try:
        # Get region
        region = _get_region_for_location(location)
        if not region:
            return {
                "success": False,
                "message": "No historical data available for this location",
                "data_source": "historical_weather_data.json"
            }
        
        # Get current month
        month = _get_current_month()
        
        # Load historical data for region
        data = _load_historical_data()
        regional_data = data.get("regions", {}).get(region, {})
        if not regional_data:
            return {"success": False, "message": "Region data not found"}
        
        month_data = regional_data.get("months", {}).get(month, {})
        if not month_data:
            return {"success": False, "message": "Month data not found"}
        
        # Extract current weather values
        current_temp = current_weather.get("temperature")
        current_humidity = current_weather.get("humidity")
        current_rainfall = current_weather.get("rainfall_3h", 0)
        
        if current_temp is None or current_humidity is None:
            return {"success": False, "message": "Incomplete current weather data"}
        
        # Get historical averages
        hist_temp = month_data.get("avg_temp_c", {})
        hist_temp_avg = (hist_temp.get("min", 0) + hist_temp.get("max", 0)) / 2
        hist_humidity = month_data.get("avg_humidity_percent", 0)
        hist_rainfall = month_data.get("avg_rainfall_mm", 0)
        
        # Calculate deviations
        temp_diff = current_temp - hist_temp_avg
        humidity_diff = current_humidity - hist_humidity
        
        # Format deviations
        temp_deviation = f"{temp_diff:+.1f}°C" if abs(temp_diff) >= 0.5 else "Normal"
        humidity_deviation = f"{humidity_diff:+.0f}%" if abs(humidity_diff) >= 3 else "Normal"
        
        # Risk insights
        risk_insights = []
        
        if humidity_diff >= 15:
            risk_insights.append(f"Humidity {abs(humidity_diff):.0f}% above normal → Elevated fungal disease risk")
        elif humidity_diff >= 10:
            risk_insights.append(f"Humidity {abs(humidity_diff):.0f}% above normal → Moderate fungal risk")
        
        if temp_diff >= 3:
            risk_insights.append(f"Temperature {abs(temp_diff):.1f}°C above normal → Increased pest activity possible")
        elif temp_diff <= -3:
            risk_insights.append(f"Temperature {abs(temp_diff):.1f}°C below normal → Slower disease development")
        
        if current_rainfall > hist_rainfall * 1.5:
            risk_insights.append(f"Rainfall above seasonal average → Increased leaf wetness risk")
        
        if not risk_insights:
            risk_insights.append("Weather conditions within normal seasonal range")
        
        return {
            "success": True,
            "region": region,
            "month": month,
            "temperature_deviation": temp_deviation,
            "humidity_deviation": humidity_deviation,
            "current_vs_historical": {
                "temperature": {
                    "current": round(current_temp, 1),
                    "historical_avg": round(hist_temp_avg, 1),
                    "difference": round(temp_diff, 1)
                },
                "humidity": {
                    "current": int(current_humidity),
                    "historical_avg": int(hist_humidity),
                    "difference": int(humidity_diff)
                }
            },
            "risk_insights": risk_insights,
            "data_source": "India Meteorological Department 30-year normals"
        }
        
    except Exception as e:
        # Fail gracefully
        return {
            "success": False,
            "message": f"Error analyzing historical data: {str(e)}",
            "data_source": "historical_weather_data.json"
        }


# Example usage and testing
if __name__ == "__main__":
    # Test with sample current weather
    sample_weather = {
        "temperature": 32.5,
        "humidity": 85,
        "rainfall_3h": 5
    }
    
    result = analyze_historical_deviation("Chennai", sample_weather)
    print(json.dumps(result, indent=2))
