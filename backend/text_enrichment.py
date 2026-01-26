"""
Post-processing script to inject real database values into AI-generated recommendations.
This ensures that effectiveness, environmental impact, and harm ratings come from the database, not AI guesses.
"""

def inject_real_values_to_text(text: str, products_data: list, product_type: str = "pesticide") -> str:
    """
    Post-process AI text to ensure database values are shown inline.
    Scans for product names and appends actual database ratings.
    """
    if not products_data or not text:
        return text
    
    enriched_text = text
    
    for product in products_data:
        name = product.get("name", "")
        if not name or name not in text:
            continue
        
        # Build real values string
        real_values = []
        
        if product_type == "pesticide":
            # For pesticides
            effectiveness = product.get("effectiveness", "")
            env_impact = product.get("environmental_impact", "")
            harm = product.get("harm_to_beneficials", "")
            
            if effectiveness:
                eff_display = format_effectiveness_inline(effectiveness)
                real_values.append(f"⭐ Effectiveness: {eff_display}")
            
            if env_impact:
                env_display = format_impact_inline(env_impact)
                real_values.append(f"🌍 Environmental Impact: {env_display}")
            
            if harm:
                harm_display = format_impact_inline(harm)
                warning = " ⚠️ Toxic to bees!" if harm in ["high", "very_high"] else ""
                real_values.append(f"🐝 Harm to Beneficial Insects: {harm_display}{warning}")
        
        else:
            # For fertilizers
            effectiveness = product.get("effectiveness", "")
            env_impact = product.get("environmental_impact", "")
            
            if effectiveness:
                eff_display = format_effectiveness_inline(effectiveness)
                real_values.append(f"⭐ Effectiveness: {eff_display}")
            
            if env_impact:
                env_display = format_impact_inline(env_impact)
                real_values.append(f"🌍 Environmental Impact: {env_display}")
        
        # Find where this product is mentioned and inject values
        if real_values:
            # Create the database values annotation
            db_annotation = "\n  " + "\n  ".join(real_values)
            
            # Find the product mention and inject after it
            # Look for pattern: "• ProductName - ₹"
            import re
            pattern = rf"(• {re.escape(name)} - ₹[^\n]+)"
            enriched_text = re.sub(
                pattern,
                r"\1" + db_annotation,
                enriched_text,
                count=1
            )
    
    return enriched_text


def format_effectiveness_inline(level: str) -> str:
    """Format effectiveness for inline display."""
    mapping = {
        "low": "Low",
        "medium": "Medium",
        "high": "High",
        "very_high": "Very High"
    }
    return mapping.get(level, level.capitalize())


def format_impact_inline(level: str) -> str:
    """Format impact level for inline display."""
    mapping = {
        "very_low": "Low",
        "low": "Low",
        "medium": "Medium",
        "high": "High"
    }
    return mapping.get(level, level.capitalize())
