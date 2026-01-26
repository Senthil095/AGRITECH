"""
Yield Impact Estimator Module
Estimates potential yield loss percentage based on crop, disease/pest, growth stage, and risk level.
This module is ADDITIVE - does not modify existing disease prediction logic.
"""

import json
import os
from typing import Dict, Optional, Tuple, Any

# Load yield impact data
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
YIELD_DATA_PATH = os.path.join(BASE_DIR, "database", "yield_impact_mapping.json")

# Cache
_yield_data_cache = None


def _load_yield_data() -> Dict:
    """Load yield impact mapping from JSON file."""
    global _yield_data_cache
    
    if _yield_data_cache is None:
        try:
            with open(YIELD_DATA_PATH, "r", encoding="utf-8") as f:
                _yield_data_cache = json.load(f)
        except (FileNotFoundError, json.JSONDecodeError):
            return {"crops": {}, "risk_level_modifiers": {}}
    
    return _yield_data_cache


def _normalize_stage(stage: str) -> str:
    """Normalize growth stage name."""
    return stage.lower().replace(" ", "_")


def estimate_yield_loss(
    crop: str,
    risk_type: str,
    risk_name: str,
    growth_stage: str,
    risk_level: str = "medium"
) -> Optional[Dict[str, Any]]:
    """
    Estimate yield loss percentage based on crop disease/pest and risk level.
    
    Args:
        crop: Crop name (e.g., 'rice', 'tomato')
        risk_type: 'disease' or 'pest'
        risk_name: Disease or pest name
        growth_stage: Current growth stage
        risk_level: 'low', 'medium', or 'high'
    
    Returns:
        Dict with yield loss estimate or None if data unavailable:
        {
            "success": bool,
            "crop": str,
            "risk_name": str,
            "growth_stage": str,
            "risk_level": str,
            "estimated_loss_percent": {"min": float, "max": float},
            "data_source": str,
            "caveat": str
        }
    """
    try:
        data = _load_yield_data()
        
        # Normalize inputs
        crop_lower = crop.lower()
        risk_name_lower = risk_name.lower().replace(" ", "_")
        stage_normalized = _normalize_stage(growth_stage)
        risk_level_lower = risk_level.lower()
        
        # Get crop data
        crop_data = data.get("crops", {}).get(crop_lower, {})
        if not crop_data:
            return {
                "success": False,
                "message": f"No yield loss data available for crop: {crop}",
                "data_source": "yield_impact_mapping.json"
            }
        
        # Get risk data (currently only diseases in database)
        if risk_type.lower() == "disease":
            risk_data = crop_data.get("diseases", {}).get(risk_name_lower, {})
        else:
            # Pest data not yet in database
            return {
                "success": False,
                "message": f"Pest impact data not yet available",
                "data_source": "yield_impact_mapping.json"
            }
        
        if not risk_data:
            return {
                "success": False,
                "message": f"No data for {risk_name} in {crop}",
                "data_source": "yield_impact_mapping.json"
            }
        
        # Get stage-specific loss
        stage_loss = risk_data.get(stage_normalized, {})
        if not stage_loss:
            # Try without underscores
            stage_alt = growth_stage.lower().replace("_", " ")
            for key in risk_data.keys():
                if stage_alt in key or key in stage_alt:
                    stage_loss = risk_data[key]
                    break
        
        if not stage_loss or "min_loss" not in stage_loss:
            return {
                "success": False,
                "message": f"No yield loss data for {growth_stage} stage",
                "data_source": "yield_impact_mapping.json"
            }
        
        # Get base loss range
        min_loss = stage_loss["min_loss"]
        max_loss = stage_loss["max_loss"]
        
        # Apply risk level modifier
        modifiers = data.get("risk_level_modifiers", {
            "low": 0.4,
            "medium": 1.0,
            "high": 1.3
        })
        
        modifier = modifiers.get(risk_level_lower, 1.0)
        
        # Calculate adjusted loss
        adjusted_min = min_loss * modifier
        adjusted_max = max_loss * modifier
        
        # Cap at 100%
        adjusted_min = min(adjusted_min, 100)
        adjusted_max = min(adjusted_max, 100)
        
        return {
            "success": True,
            "crop": crop,
            "risk_name": risk_name,
            "growth_stage": growth_stage,
            "risk_level": risk_level,
            "estimated_loss_percent": {
                "min": round(adjusted_min, 1),
                "max": round(adjusted_max, 1)
            },
            "base_loss_percent": {
                "min": min_loss,
                "max": max_loss
            },
            "modifier_applied": modifier,
            "data_source": "ICAR research publications",
            "caveat": "Actual losses depend on weather, variety resistance, and management practices"
        }
        
    except Exception as e:
        return {
            "success": False,
            "message": f"Error estimating yield loss: {str(e)}",
            "data_source": "yield_impact_mapping.json"
        }


# Example usage
if __name__ == "__main__":
    # Test
    result = estimate_yield_loss(
        crop="rice",
        risk_type="disease",
        risk_name="rice_blast",
        growth_stage="flowering",
        risk_level="high"
    )
    print(json.dumps(result, indent=2))
