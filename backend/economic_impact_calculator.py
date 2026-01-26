"""
Economic Impact Calculator Module
Converts yield loss estimates into monetary impact and ROI calculations.
This module is ADDITIVE - independent calculation layer, no modifications to existing logic.
"""

import json
import os
from typing import Dict, Optional, Tuple, Any

# Load market data
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
MARKET_DATA_PATH = os.path.join(BASE_DIR, "database", "market_prices.json")

# Cache
_market_data_cache = None


def _load_market_data() -> Dict:
    """Load market prices and yield data from JSON file."""
    global _market_data_cache
    
    if _market_data_cache is None:
        try:
            with open(MARKET_DATA_PATH, "r", encoding="utf-8") as f:
                _market_data_cache = json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            return {"crops": {}, "preventive_action_costs": {}}
    
    return _market_data_cache


def calculate_economic_impact(
    crop: str,
    area_acres: float,
    yield_loss_percent_range: Tuple[float, float],
    preventive_action_type: Optional[str] = None
) -> Optional[Dict[str, Any]]:
    """
    Calculate economic impact of crop disease/pest in monetary terms.
    
    Args:
        crop: Crop name
        area_acres: Cultivated area in acres
        yield_loss_percent_range: (min_loss%, max_loss%) tuple
        preventive_action_type: Optional preventive action
            ('organic_spray', 'chemical_spray', 'bio_control', etc.)
    
    Returns:
        Dict with economic impact analysis or None if data unavailable:
        {
            "success": bool,
            "crop": str,
            "area_acres": float,
            "potential_loss_inr": {"min": float, "max": float},
            "preventive_cost_inr": float,
            "net_savings_inr": {"min": float, "max": float},
            "roi_percent": float,
            "cost_benefit_ratio": float,
            "data_source": str
        }
    """
    try:
        data = _load_market_data()
        
        # Normalize crop name
        crop_lower = crop.lower()
        
        # Get crop economic data
        crop_data = data.get("crops", {}).get(crop_lower, {})
        if not crop_data:
            return {
                "success": False,
                "message": f"No market data available for crop: {crop}",
                "data_source": "market_prices.json"
            }
        
        # Get average yield and price
        avg_yield_per_acre = crop_data.get("avg_yield_per_acre_kg", 0)
        market_price_per_kg = crop_data.get("market_price_per_kg_inr", 0)
        
        if avg_yield_per_acre == 0 or market_price_per_kg == 0:
            return {
                "success": False,
                "message": "Incomplete market data",
                "data_source": "market_prices.json"
            }
        
        # Calculate potential loss
        min_loss_percent, max_loss_percent = yield_loss_percent_range
        
        # Total potential yield value
        total_yield_kg = area_acres * avg_yield_per_acre
        total_value_inr = total_yield_kg * market_price_per_kg
        
        # Loss in INR
        min_loss_inr = total_value_inr * (min_loss_percent / 100)
        max_loss_inr = total_value_inr * (max_loss_percent / 100)
        
        # Preventive action cost
        preventive_cost_inr = 0
        preventive_details = None
        
        if preventive_action_type:
            action_costs = data.get("preventive_action_costs", {})
            action_data = action_costs.get(preventive_action_type, {})
            
            if action_data:
                cost_per_acre = action_data.get("cost_per_acre_inr", 0)
                applications = action_data.get("applications_needed", 1)
                preventive_cost_inr = area_acres * cost_per_acre * applications
                
                preventive_details = {
                    "action_type": preventive_action_type,
                    "description": action_data.get("description", ""),
                    "cost_per_acre": cost_per_acre,
                    "applications_needed": applications,
                    "total_cost": preventive_cost_inr
                }
        
        # Net savings (loss avoided - preventive cost)
        min_savings = min_loss_inr - preventive_cost_inr
        max_savings = max_loss_inr - preventive_cost_inr
        
        # ROI calculation
        if preventive_cost_inr > 0:
            # Use average savings for ROI
            avg_savings = (min_savings + max_savings) / 2
            roi_percent = (avg_savings / preventive_cost_inr) * 100
            cost_benefit_ratio = avg_savings / preventive_cost_inr
        else:
            roi_percent = 0
            cost_benefit_ratio = 0
        
        return {
            "success": True,
            "crop": crop,
            "area_acres": area_acres,
            "yield_estimates": {
                "avg_yield_per_acre_kg": avg_yield_per_acre,
                "total_expected_yield_kg": total_yield_kg,
                "market_price_per_kg_inr": market_price_per_kg,
                "total_crop_value_inr": round(total_value_inr, 2)
            },
            "potential_loss_inr": {
                "min": round(min_loss_inr, 2),
                "max": round(max_loss_inr, 2),
                "avg": round((min_loss_inr + max_loss_inr) / 2, 2)
            },
            "preventive_cost_inr": round(preventive_cost_inr, 2),
            "preventive_action": preventive_details,
            "net_savings_inr": {
                "min": round(min_savings, 2),
                "max": round(max_savings, 2),
                "avg": round((min_savings + max_savings) / 2, 2)
            },
            "roi_percent": round(roi_percent, 1),
            "cost_benefit_ratio": round(cost_benefit_ratio, 2),
            "recommendation": _get_economic_recommendation(roi_percent, cost_benefit_ratio),
            "data_source": "Ministry of Agriculture & Farmers Welfare - Market Intelligence",
            "caveats": data.get("notes", {})
        }
        
    except Exception as e:
        return {
            "success": False,
            "message": f"Error calculating economic impact: {str(e)}",
            "data_source": "market_prices.json"
        }


def _get_economic_recommendation(roi_percent: float, cost_benefit_ratio: float) -> str:
    """Generate economic recommendation based on ROI."""
    if cost_benefit_ratio >= 5:
        return "Highly economical - Strong ROI expected from preventive action"
    elif cost_benefit_ratio >= 2:
        return "Economically viable - Preventive action recommended"
    elif cost_benefit_ratio >= 1:
        return "Marginally beneficial - Consider preventive action"
    elif cost_benefit_ratio > 0:
        return "Low ROI - Evaluate if preventive action is necessary"
    else:
        return "No preventive action specified - Cannot calculate ROI"


# Example usage
if __name__ == "__main__":
    # Test
    result = calculate_economic_impact(
        crop="rice",
        area_acres=5,
        yield_loss_percent_range=(15, 30),
        preventive_action_type="organic_spray"
    )
    print(json.dumps(result, indent=2))
