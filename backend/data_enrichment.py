"""
Helper functions for enriching AI recommendations with real database values.
"""
import json
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# Load databases
with open(os.path.join(BASE_DIR, "database", "fertilizers.json"), "r", encoding="utf-8") as f:
    FERTILIZERS_DB = json.load(f)["fertilizers"]

with open(os.path.join(BASE_DIR, "database", "pesticides.json"), "r", encoding="utf-8") as f:
    PESTICIDES_DB = json.load(f)["pesticides"]


def format_impact_level(level: str) -> str:
    """Convert database impact levels to display format."""
    mapping = {
        "very_low": "Low",
        "low": "Low",
        "medium": "Medium",
        "high": "High"
    }
    return mapping.get(level, level.capitalize())


def format_effectiveness(level: str) -> str:
    """Convert database effectiveness to display format."""
    mapping = {
        "low": "Low",
        "medium": "Medium",
        "high": "High",
        "very_high": "Very High"
    }
    return mapping.get(level, level.capitalize())


def create_pesticide_comparison_table(pesticides_data: list) -> str:
    """Create comparison table from actual pesticide database data."""
    if not pesticides_data or len(pesticides_data) == 0:
        return ""
    
    # Sort by effectiveness (very_high > high > medium > low) then by type (organic first)
    effectiveness_order = {"very_high": 4, "high": 3, "medium": 2, "low": 1}
    type_priority = {"organic": 3, "bio_pesticide": 2, "bio_fungicide": 2, "chemical": 1}
    
    sorted_pesticides = sorted(
        pesticides_data,
        key=lambda x: (
            effectiveness_order.get(x.get("effectiveness", "low"), 0),
            type_priority.get(x.get("type", ""), 0)
        ),
        reverse=True
    )
    
    # Take top 5-8 products
    top_products = sorted_pesticides[:min(8, len(sorted_pesticides))]
    
    table = "| Product | Type | Price | Effectiveness | Harm to Bees |\n"
    table += "|---------|------|-------|---------------|--------------|  \n"
    
    for p in top_products:
        name = p.get("name", "")
        ptype = p.get("type", "").replace("_", " ").title()
        price = f"₹{p.get('price_per_kg') or p.get('price_per_liter', 'N/A')}"
        if "per_liter" in str(p):
            price += "/L"
        else:
            price += "/kg"
        
        effectiveness = format_effectiveness(p.get("effectiveness", "medium"))
        harm = format_impact_level(p.get("harm_to_beneficials", "low"))
        
        table += f"| {name} | {ptype} | {price} | {effectiveness} | {harm} |\n"
    
    return table


def create_fertilizer_comparison_table(crop: str, soil_type: str, growth_stage: str = "", prefer_organic: bool = False) -> str:
    """Create fertilizer comparison table from database - context-aware and balanced."""
    # Filter fertilizers suitable for the crop
    suitable_fertilizers = []
    
    for f in FERTILIZERS_DB:
        crops = f.get("crops", [])
        # Check if suitable for this crop
        if "all" in [c.lower() for c in crops] or crop.lower() in [c.lower() for c in crops]:
            # Check if suitable for growth stage if specified
            stages = f.get("best_for_stages", ["all"])
            if growth_stage:
                if "all" in stages or growth_stage.lower() in [s.lower() for s in stages]:
                    suitable_fertilizers.append(f)
            else:
                suitable_fertilizers.append(f)
    
    # If no crop-specific, use all fertilizers
    if not suitable_fertilizers:
        suitable_fertilizers = FERTILIZERS_DB[:12]  # At least show some options
    
    # Create balanced selection: mix of organic and chemical
    organic_ferts = [f for f in suitable_fertilizers if f.get("type") in ["organic", "bio_fertilizer"]]
    chemical_ferts = [f for f in suitable_fertilizers if f.get("type") == "chemical"]
    
    # Sort each category by effectiveness
    effectiveness_order = {"very_high": 4, "high": 3, "medium": 2, "low": 1}
    organic_ferts.sort(key=lambda x: effectiveness_order.get(x.get("effectiveness", "medium"), 2), reverse=True)
    chemical_ferts.sort(key=lambda x: effectiveness_order.get(x.get("effectiveness", "medium"), 2), reverse=True)
    
    # Select balanced mix: if user prefers organic, show more organic options
    if prefer_organic:
        selected = organic_ferts[:5] + chemical_ferts[:3]
    else:
        selected = organic_ferts[:3] + chemical_ferts[:5]
    
    # Ensure we have at least 5 products
    if len(selected) < 5:
        selected = suitable_fertilizers[:8]
    
    table = "| Product | Type | Price | Effectiveness | Environmental Impact |\n"
    table += "|---------|------|-------|---------------|--------------------|  \n"
    
    for f in selected[:8]:  # Max 8 products
        name = f.get("name", "")
        ftype = f.get("type", "").replace("_", " ").title()
        price_val = f.get('price_per_kg', f.get('price_per_liter', 'N/A'))
        price = f"₹{price_val}/kg" if 'price_per_kg' in f else f"₹{price_val}/L"
        effectiveness = format_effectiveness(f.get("effectiveness", "medium"))
        impact = format_impact_level(f.get("environmental_impact", "medium"))
        
        table += f"| {name} | {ftype} | {price} | {effectiveness} | {impact} |\n"
    
    return table


def enrich_pesticide_text(text: str, pesticides_data: list) -> str:
    """Enrich AI-generated text with actual database values for pesticides."""
    if not pesticides_data:
        return text
    
    # For each pesticide in the database, ensure values are from database
    enriched = text
    for p in pesticides_data:
        name = p.get("name", "")
        if name in enriched:
            # Add actual database values as inline data
            effectiveness = format_effectiveness(p.get("effectiveness", "medium"))
            env_impact = format_impact_level(p.get("environmental_impact", "medium"))
            harm = format_impact_level(p.get("harm_to_beneficials", "low"))
            
            # This ensures real data is visible
            enriched += f"\n  [DB: {name} - Effectiveness: {effectiveness}, Impact: {env_impact}, Harm: {harm}]"
    
    return enriched
