"""
Weather Service Module
Integrates with OpenWeatherMap API for real-time weather data and forecasts.
"""

import os
import json
import time
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
import requests

# API Configuration
OPENWEATHERMAP_API_KEY = os.environ.get("OPENWEATHERMAP_API_KEY", "91a462ea1a3054cc13234c943bec087a")
BASE_URL = "https://api.openweathermap.org/data/2.5"

# Cache configuration
CACHE_DURATION_SECONDS = 1800  # 30 minutes
_weather_cache: Dict[str, Dict] = {}


def get_api_key() -> str:
    """Get API key from environment or .env file."""
    api_key = os.environ.get("OPENWEATHERMAP_API_KEY", "91a462ea1a3054cc13234c943bec087a")
    
    if not api_key:
        # Try loading from .env file
        env_path = os.path.join(os.path.dirname(__file__), "..", ".env")
        if os.path.exists(env_path):
            with open(env_path, "r") as f:
                for line in f:
                    if line.startswith("OPENWEATHERMAP_API_KEY="):
                        api_key = line.split("=", 1)[1].strip().strip('"\'')
                        break
    
    return api_key


def get_cached_weather(cache_key: str) -> Optional[Dict]:
    """Get cached weather data if still valid."""
    if cache_key in _weather_cache:
        cached = _weather_cache[cache_key]
        if time.time() - cached["timestamp"] < CACHE_DURATION_SECONDS:
            return cached["data"]
    return None


def set_cached_weather(cache_key: str, data: Dict) -> None:
    """Cache weather data."""
    _weather_cache[cache_key] = {
        "timestamp": time.time(),
        "data": data
    }


def get_coordinates_for_location(location: str, api_key: str) -> Optional[Dict]:
    """
    Get latitude and longitude for a location using OpenWeatherMap Geocoding API.
    Supports city names and Indian pincodes.
    """
    # Check if location is a pincode (6 digits for India)
    if location.isdigit() and len(location) == 6:
        # For Indian pincodes, append India country code
        geo_url = f"http://api.openweathermap.org/geo/1.0/zip?zip={location},IN&appid={api_key}"
    else:
        # For city names, add India to improve accuracy
        search_query = f"{location},IN" if "india" not in location.lower() else location
        geo_url = f"http://api.openweathermap.org/geo/1.0/direct?q={search_query}&limit=1&appid={api_key}"
    
    try:
        response = requests.get(geo_url, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        if isinstance(data, list) and len(data) > 0:
            return {"lat": data[0]["lat"], "lon": data[0]["lon"], "name": data[0].get("name", location)}
        elif isinstance(data, dict) and "lat" in data:
            return {"lat": data["lat"], "lon": data["lon"], "name": data.get("name", location)}
        
        return None
    except Exception as e:
        print(f"Geocoding error: {e}")
        return None


def get_weather_by_coordinates(lat: float, lon: float) -> Dict[str, Any]:
    """
    Get weather directly from GPS coordinates (most precise method).
    
    Args:
        lat: Latitude (-90 to 90)
        lon: Longitude (-180 to 180)
        
    Returns:
        Dict with current weather and forecast data
    """
    cache_key = f"gps_{lat}_{lon}"
    
    api_key = get_api_key()
    if not api_key:
        return {
            "success": False,
            "error": "Weather API key not configured",
            "location": f"GPS: {lat}, {lon}"
        }
    
    try:
        # Get current weather directly from coordinates
        weather_url = f"{BASE_URL}/weather?lat={lat}&lon={lon}&appid={api_key}&units=metric"
        response = requests.get(weather_url, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        location_name = data.get("name", f"Lat:{lat}, Lon:{lon}")
        
        # Get forecast
        forecast_url = f"{BASE_URL}/forecast?lat={lat}&lon={lon}&appid={api_key}&units=metric"
        forecast_response = requests.get(forecast_url, timeout=10)
        forecast_response.raise_for_status()
        forecast_data = forecast_response.json()
        
        # Aggregate forecast
        daily_forecasts = aggregate_to_daily(forecast_data["list"], 5)
        
        # Build response
        current_weather = {
            "success": True,
            "location": location_name,
            "coordinates": {"lat": lat, "lon": lon},
            "timestamp": datetime.now().isoformat(),
            "temperature": {
                "current": round(data["main"]["temp"], 1),
                "feels_like": round(data["main"]["feels_like"], 1),
                "min": round(data["main"]["temp_min"], 1),
                "max": round(data["main"]["temp_max"], 1),
                "unit": "celsius"
            },
            "humidity": {
                "value": data["main"]["humidity"],
                "unit": "percent"
            },
            "wind": {
                "speed": round(data["wind"].get("speed", 0) * 3.6, 1),
                "unit": "km/h"
            },
            "conditions": {
                "main": data["weather"][0]["main"],
                "description": data["weather"][0]["description"],
                "icon": data["weather"][0]["icon"]
            },
            "rainfall": {
                "last_1h": data.get("rain", {}).get("1h", 0),
                "last_3h": data.get("rain", {}).get("3h", 0),
                "unit": "mm"
            },
            "clouds": {
                "coverage": data["clouds"]["all"],
                "unit": "percent"
            }
        }
        
        forecast_result = {
            "success": True,
            "location": location_name,
            "coordinates": {"lat": lat, "lon": lon},
            "timestamp": datetime.now().isoformat(),
            "days_requested": 5,
            "forecasts": daily_forecasts
        }
        
        # Return combined summary
        return {
            "success": True,
            "location": location_name,
            "current_weather": current_weather,
            "forecast": forecast_result,
            "risk_analysis": analyze_forecast_for_disease_risk(daily_forecasts)
        }
        
    except Exception as e:
        print(f"GPS weather error: {e}")
        return {
            "success": False,
            "error": str(e),
            "location": f"GPS: {lat}, {lon}"
        }


def get_current_weather(location: str) -> Dict[str, Any]:
    """
    Get current weather for a location.
    
    Args:
        location: City name or Indian pincode
        
    Returns:
        Dict with temperature, humidity, rainfall, wind, conditions
    """
    cache_key = f"current_{location.lower()}"
    cached = get_cached_weather(cache_key)
    if cached:
        return cached
    
    api_key = get_api_key()
    if not api_key:
        return get_fallback_weather(location)
    
    try:
        # Get coordinates
        coords = get_coordinates_for_location(location, api_key)
        if not coords:
            return get_fallback_weather(location)
        
        # Get current weather
        weather_url = f"{BASE_URL}/weather?lat={coords['lat']}&lon={coords['lon']}&appid={api_key}&units=metric"
        response = requests.get(weather_url, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        # Parse response
        result = {
            "success": True,
            "location": coords.get("name", location),
            "coordinates": {"lat": coords["lat"], "lon": coords["lon"]},
            "timestamp": datetime.now().isoformat(),
            "temperature": {
                "current": round(data["main"]["temp"], 1),
                "feels_like": round(data["main"]["feels_like"], 1),
                "min": round(data["main"]["temp_min"], 1),
                "max": round(data["main"]["temp_max"], 1),
                "unit": "celsius"
            },
            "humidity": {
                "value": data["main"]["humidity"],
                "unit": "percent"
            },
            "wind": {
                "speed": round(data["wind"].get("speed", 0) * 3.6, 1),  # m/s to km/h
                "unit": "km/h"
            },
            "conditions": {
                "main": data["weather"][0]["main"],
                "description": data["weather"][0]["description"],
                "icon": data["weather"][0]["icon"]
            },
            "rainfall": {
                "last_1h": data.get("rain", {}).get("1h", 0),
                "last_3h": data.get("rain", {}).get("3h", 0),
                "unit": "mm"
            },
            "clouds": {
                "coverage": data["clouds"]["all"],
                "unit": "percent"
            }
        }
        
        set_cached_weather(cache_key, result)
        return result
        
    except requests.exceptions.RequestException as e:
        print(f"Weather API error: {e}")
        return get_fallback_weather(location)
    except Exception as e:
        print(f"Weather parsing error: {e}")
        return get_fallback_weather(location)


def get_weather_forecast(location: str, days: int = 5) -> Dict[str, Any]:
    """
    Get weather forecast for a location.
    
    Args:
        location: City name or Indian pincode
        days: Number of days (max 5 for free API)
        
    Returns:
        Dict with daily forecasts including temperature, humidity, rainfall
    """
    cache_key = f"forecast_{location.lower()}_{days}"
    cached = get_cached_weather(cache_key)
    if cached:
        return cached
    
    api_key = get_api_key()
    if not api_key:
        return get_fallback_forecast(location, days)
    
    try:
        # Get coordinates
        coords = get_coordinates_for_location(location, api_key)
        if not coords:
            return get_fallback_forecast(location, days)
        
        # Get 5-day forecast (3-hour intervals)
        forecast_url = f"{BASE_URL}/forecast?lat={coords['lat']}&lon={coords['lon']}&appid={api_key}&units=metric"
        response = requests.get(forecast_url, timeout=10)
        response.raise_for_status()
        data = response.json()
        
        # Aggregate to daily forecasts
        daily_forecasts = aggregate_to_daily(data["list"], days)
        
        result = {
            "success": True,
            "location": coords.get("name", location),
            "coordinates": {"lat": coords["lat"], "lon": coords["lon"]},
            "timestamp": datetime.now().isoformat(),
            "days_requested": days,
            "forecasts": daily_forecasts
        }
        
        set_cached_weather(cache_key, result)
        return result
        
    except requests.exceptions.RequestException as e:
        print(f"Forecast API error: {e}")
        return get_fallback_forecast(location, days)
    except Exception as e:
        print(f"Forecast parsing error: {e}")
        return get_fallback_forecast(location, days)


def aggregate_to_daily(hourly_data: List[Dict], days: int) -> List[Dict]:
    """Aggregate 3-hourly forecast to daily summaries."""
    daily = {}
    
    for item in hourly_data:
        date = item["dt_txt"].split(" ")[0]
        
        if date not in daily:
            daily[date] = {
                "date": date,
                "temps": [],
                "humidity": [],
                "rainfall": 0,
                "conditions": [],
                "wind_speeds": []
            }
        
        daily[date]["temps"].append(item["main"]["temp"])
        daily[date]["humidity"].append(item["main"]["humidity"])
        daily[date]["rainfall"] += item.get("rain", {}).get("3h", 0)
        daily[date]["conditions"].append(item["weather"][0]["main"])
        daily[date]["wind_speeds"].append(item["wind"]["speed"] * 3.6)
    
    # Convert to final format
    result = []
    for date, data in list(daily.items())[:days]:
        # Get most common condition
        condition_counts = {}
        for c in data["conditions"]:
            condition_counts[c] = condition_counts.get(c, 0) + 1
        main_condition = max(condition_counts, key=condition_counts.get)
        
        result.append({
            "date": date,
            "day_name": datetime.strptime(date, "%Y-%m-%d").strftime("%A"),
            "temperature": {
                "min": round(min(data["temps"]), 1),
                "max": round(max(data["temps"]), 1),
                "avg": round(sum(data["temps"]) / len(data["temps"]), 1),
                "unit": "celsius"
            },
            "humidity": {
                "min": min(data["humidity"]),
                "max": max(data["humidity"]),
                "avg": round(sum(data["humidity"]) / len(data["humidity"])),
                "unit": "percent"
            },
            "rainfall": {
                "total": round(data["rainfall"], 1),
                "unit": "mm"
            },
            "wind": {
                "avg_speed": round(sum(data["wind_speeds"]) / len(data["wind_speeds"]), 1),
                "max_speed": round(max(data["wind_speeds"]), 1),
                "unit": "km/h"
            },
            "conditions": main_condition
        })
    
    return result


def get_weather_summary(location: str) -> Dict[str, Any]:
    """
    Get comprehensive weather summary for disease risk assessment.
    Combines current weather and 5-day forecast.
    """
    current = get_current_weather(location)
    forecast = get_weather_forecast(location, 5)
    
    if not current.get("success") and not forecast.get("success"):
        return {
            "success": False,
            "error": "Could not fetch weather data",
            "location": location
        }
    
    # Calculate risk factors from forecast
    forecast_analysis = analyze_forecast_for_disease_risk(forecast.get("forecasts", []))
    
    return {
        "success": True,
        "location": current.get("location", location),
        "current_weather": current,
        "forecast": forecast,
        "risk_analysis": forecast_analysis
    }


def analyze_forecast_for_disease_risk(forecasts: List[Dict]) -> Dict:
    """Analyze forecast data for disease risk indicators."""
    if not forecasts:
        return {"days_analyzed": 0}
    
    high_humidity_days = 0
    total_rainfall = 0
    avg_temp_sum = 0
    max_humidity = 0
    rain_days = 0
    
    for f in forecasts:
        avg_humidity = f.get("humidity", {}).get("avg", 50)
        if avg_humidity > 80:
            high_humidity_days += 1
        if avg_humidity > max_humidity:
            max_humidity = avg_humidity
        
        rainfall = f.get("rainfall", {}).get("total", 0)
        total_rainfall += rainfall
        if rainfall > 0:
            rain_days += 1
        
        avg_temp_sum += f.get("temperature", {}).get("avg", 25)
    
    avg_temp = avg_temp_sum / len(forecasts) if forecasts else 25
    
    # Determine overall risk level
    risk_level = "low"
    if high_humidity_days >= 3 or total_rainfall > 50:
        risk_level = "high"
    elif high_humidity_days >= 1 or total_rainfall > 20:
        risk_level = "medium"
    
    return {
        "days_analyzed": len(forecasts),
        "high_humidity_days": high_humidity_days,
        "max_humidity_percent": max_humidity,
        "total_rainfall_mm": round(total_rainfall, 1),
        "rain_days": rain_days,
        "average_temperature": round(avg_temp, 1),
        "overall_disease_risk": risk_level,
        "risk_factors": get_risk_factors(high_humidity_days, total_rainfall, max_humidity)
    }


def get_risk_factors(high_humidity_days: int, total_rainfall: float, max_humidity: int) -> List[str]:
    """Generate list of risk factors based on weather analysis."""
    factors = []
    
    if max_humidity > 90:
        factors.append("Very high humidity (>90%) creates ideal conditions for fungal diseases")
    elif max_humidity > 80:
        factors.append("High humidity (>80%) increases risk of fungal infections")
    
    if high_humidity_days >= 3:
        factors.append(f"Extended humid period ({high_humidity_days} days) may trigger disease outbreak")
    
    if total_rainfall > 80:
        factors.append("Heavy rainfall expected - high waterlogging and disease spread risk")
    elif total_rainfall > 40:
        factors.append("Moderate rainfall - monitor for post-rain disease symptoms")
    
    if not factors:
        factors.append("Weather conditions are favorable - maintain routine monitoring")
    
    return factors


def get_fallback_weather(location: str) -> Dict[str, Any]:
    """
    Provide estimated weather when API is unavailable.
    Uses seasonal averages for Indian locations.
    """
    # Get current month for seasonal estimates
    month = datetime.now().month
    
    # Seasonal patterns for India
    if month in [6, 7, 8, 9]:  # Monsoon
        temp_avg = 28
        humidity_avg = 85
        rainfall_likely = 15
        conditions = "Rain"
    elif month in [10, 11, 2, 3]:  # Post-monsoon/Pre-summer
        temp_avg = 26
        humidity_avg = 60
        rainfall_likely = 2
        conditions = "Clear"
    elif month in [4, 5]:  # Summer
        temp_avg = 35
        humidity_avg = 45
        rainfall_likely = 0
        conditions = "Clear"
    else:  # Winter (Dec, Jan)
        temp_avg = 18
        humidity_avg = 55
        rainfall_likely = 0
        conditions = "Clear"
    
    return {
        "success": False,
        "is_fallback": True,
        "message": "Using seasonal estimates - API unavailable",
        "location": location,
        "timestamp": datetime.now().isoformat(),
        "temperature": {
            "current": temp_avg,
            "min": temp_avg - 4,
            "max": temp_avg + 4,
            "unit": "celsius"
        },
        "humidity": {
            "value": humidity_avg,
            "unit": "percent"
        },
        "wind": {
            "speed": 10,
            "unit": "km/h"
        },
        "conditions": {
            "main": conditions,
            "description": f"Estimated {conditions.lower()} conditions"
        },
        "rainfall": {
            "last_1h": 0,
            "last_3h": rainfall_likely,
            "unit": "mm"
        }
    }


def get_fallback_forecast(location: str, days: int) -> Dict[str, Any]:
    """Provide estimated forecast when API is unavailable."""
    month = datetime.now().month
    
    # Base values by season
    if month in [6, 7, 8, 9]:  # Monsoon
        base_temp, humidity, rain_per_day = 28, 85, 12
    elif month in [10, 11, 2, 3]:
        base_temp, humidity, rain_per_day = 26, 60, 1
    elif month in [4, 5]:  # Summer
        base_temp, humidity, rain_per_day = 35, 45, 0
    else:  # Winter
        base_temp, humidity, rain_per_day = 18, 55, 0
    
    forecasts = []
    for i in range(days):
        date = (datetime.now() + timedelta(days=i)).strftime("%Y-%m-%d")
        day_name = (datetime.now() + timedelta(days=i)).strftime("%A")
        
        forecasts.append({
            "date": date,
            "day_name": day_name,
            "temperature": {
                "min": base_temp - 4,
                "max": base_temp + 4,
                "avg": base_temp,
                "unit": "celsius"
            },
            "humidity": {
                "min": humidity - 10,
                "max": humidity + 10,
                "avg": humidity,
                "unit": "percent"
            },
            "rainfall": {
                "total": rain_per_day,
                "unit": "mm"
            },
            "wind": {
                "avg_speed": 10,
                "max_speed": 20,
                "unit": "km/h"
            },
            "conditions": "Rain" if rain_per_day > 5 else "Clear"
        })
    
    return {
        "success": False,
        "is_fallback": True,
        "message": "Using seasonal estimates - API unavailable",
        "location": location,
        "timestamp": datetime.now().isoformat(),
        "days_requested": days,
        "forecasts": forecasts
    }


def check_spray_timing(location: str) -> Dict[str, Any]:
    """
    Check if current conditions are suitable for spraying pesticides/fertilizers.
    
    Returns timing recommendations based on:
    - Rain forecast
    - Wind speed
    - Humidity
    - Temperature
    """
    current = get_current_weather(location)
    forecast = get_weather_forecast(location, 2)
    
    recommendations = []
    warnings = []
    can_spray = True
    optimal_time = "Early morning (6-9 AM) or evening (4-6 PM)"
    
    # Check current wind
    wind_speed = current.get("wind", {}).get("speed", 0)
    if wind_speed > 15:
        can_spray = False
        warnings.append(f"⚠️ High wind speed ({wind_speed} km/h) - spray will drift, avoid spraying")
    elif wind_speed > 10:
        warnings.append(f"⚠️ Moderate wind ({wind_speed} km/h) - spray carefully, low pressure")
    
    # Check rain forecast for next 6 hours
    if forecast.get("forecasts"):
        today_rain = forecast["forecasts"][0].get("rainfall", {}).get("total", 0)
        tomorrow_rain = forecast["forecasts"][1].get("rainfall", {}).get("total", 0) if len(forecast["forecasts"]) > 1 else 0
        
        if today_rain > 5:
            can_spray = False
            warnings.append(f"⚠️ Rain expected today ({today_rain}mm) - product will wash off")
        elif today_rain > 0:
            warnings.append(f"⚠️ Light rain expected ({today_rain}mm) - use systemic products only")
        
        if tomorrow_rain > 10 and can_spray:
            recommendations.append(f"✅ Spray today - heavy rain expected tomorrow ({tomorrow_rain}mm)")
    
    # Check humidity
    humidity = current.get("humidity", {}).get("value", 60)
    if humidity > 90:
        warnings.append(f"⚠️ Very high humidity ({humidity}%) - reduced spray efficiency")
    elif humidity > 75:
        recommendations.append(f"✅ Good humidity ({humidity}%) for spray absorption")
    
    # Check temperature
    temp = current.get("temperature", {}).get("current", 25)
    if temp > 35:
        can_spray = False
        warnings.append(f"⚠️ High temperature ({temp}°C) - rapid evaporation, avoid mid-day spraying")
        optimal_time = "Early morning (6-7 AM) only"
    elif temp < 15:
        warnings.append(f"⚠️ Low temperature ({temp}°C) - reduced product effectiveness")
    
    # Determine overall recommendation
    if can_spray:
        if not warnings:
            status = "optimal"
            message = "Excellent conditions for spraying"
        else:
            status = "acceptable"
            message = "Conditions acceptable but not ideal"
    else:
        status = "avoid"
        message = "Conditions not suitable for spraying"
    
    return {
        "location": current.get("location", location),
        "timestamp": datetime.now().isoformat(),
        "can_spray": can_spray,
        "status": status,
        "message": message,
        "optimal_time": optimal_time,
        "current_conditions": {
            "temperature": temp,
            "humidity": humidity,
            "wind_speed": wind_speed,
            "conditions": current.get("conditions", {}).get("main", "Unknown")
        },
        "recommendations": recommendations,
        "warnings": warnings
    }


# Quick test function
if __name__ == "__main__":
    print("Testing Weather Service...")
    
    # Test with Chennai
    print("\n--- Current Weather ---")
    weather = get_current_weather("Chennai")
    print(json.dumps(weather, indent=2))
    
    print("\n--- 5-Day Forecast ---")
    forecast = get_weather_forecast("Chennai", 5)
    print(json.dumps(forecast, indent=2))
    
    print("\n--- Spray Timing ---")
    spray = check_spray_timing("Chennai")
    print(json.dumps(spray, indent=2))
