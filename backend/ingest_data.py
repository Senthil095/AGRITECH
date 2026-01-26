
import os
import json
from vector_db_service import VectorDBService

def ingest_data():
    vdb = VectorDBService()
    
    # Clear existing data to avoid duplicates during re-runs
    try:
        if vdb.count() > 0:
            print(f"Clearing existing {vdb.count()} records...")
            vdb.clear_db()
    except Exception as e:
        print(f"Note on clear: {e}")

    base_path = os.path.join(os.path.dirname(__file__), "database")
    
    documents = []
    metadatas = []
    ids = []
    
    # 1. Ingest Pesticides
    pesticides_path = os.path.join(base_path, "pesticides.json")
    if os.path.exists(pesticides_path):
        with open(pesticides_path, 'r') as f:
            data = json.load(f)
            # Handle both list or dict structure (assuming list of products based on earlier context)
            products = data.get("pesticides", []) if isinstance(data, dict) else data
            
            for idx, item in enumerate(products):
                name = item.get("name", "Unknown")
                target = item.get("target_diseases", [])
                price = item.get("price", "N/A")
                dose = item.get("dosage", "N/A")
                desc = f"Pesticide/Fungicide: {name}. Price: {price}. Effective against: {', '.join(target) if isinstance(target, list) else target}. Dosage: {dose}. Type: {item.get('type', 'Chemical')}."
                
                documents.append(desc)
                metadatas.append({"source": "pesticides.json", "type": "pesticide", "name": name})
                ids.append(f"pest_{idx}")

    # 2. Ingest Fertilizers
    fertilizers_path = os.path.join(base_path, "fertilizers.json")
    if os.path.exists(fertilizers_path):
        with open(fertilizers_path, 'r') as f:
            data = json.load(f)
            # Assuming list structure or specific key
            ferts = data.get("fertilizers", []) if isinstance(data, dict) else data
            
            for idx, item in enumerate(ferts):
                name = item.get("name", "Unknown")
                uses = item.get("suitable_for", [])
                price = item.get("price", "N/A")
                npk = item.get("npk_ratio", "N/A")
                desc = f"Fertilizer: {name}. NPK Ratio: {npk}. Price: {price}. Suitable for: {', '.join(uses) if isinstance(uses, list) else uses}. Benefits: {item.get('benefits', '')}."
                
                documents.append(desc)
                metadatas.append({"source": "fertilizers.json", "type": "fertilizer", "name": name})
                ids.append(f"fert_{idx}")

    # 3. Ingest Disease Mapping (Treatment info)
    disease_path = os.path.join(base_path, "disease_mapping.json")
    if os.path.exists(disease_path):
        with open(disease_path, 'r') as f:
            data = json.load(f)
            # Assuming key-value pairs of disease -> info
            for disease, info in data.items():
                if isinstance(info, dict):
                    # Create a rich description
                    symptoms = info.get("symptoms", "")
                    treatment = info.get("treatment", "")
                    prevention = info.get("prevention", "")
                    desc = f"Disease: {disease}. Symptoms: {symptoms}. Recommended Treatment: {treatment}. Prevention: {prevention}."
                    
                    documents.append(desc)
                    metadatas.append({"source": "disease_mapping.json", "type": "disease_info", "name": disease})
                    ids.append(f"dis_{disease}")

    # 4. Ingest Market Prices (if simple structure)
    prices_path = os.path.join(base_path, "market_prices.json")
    if os.path.exists(prices_path):
        with open(prices_path, 'r') as f:
            data = json.load(f)
            # Assuming simple dict of Item -> Price
            for item, price_info in data.items():
                price = price_info if isinstance(price_info, (str, int, float)) else str(price_info)
                desc = f"Current Market Price for {item}: {price}."
                
                documents.append(desc)
                metadatas.append({"source": "market_prices.json", "type": "price", "name": item})
                ids.append(f"price_{item}")

    if documents:
        vdb.add_documents(documents, metadatas, ids)
        print(f"Successfully ingested {len(documents)} items into Vector DB.")
    else:
        print("No data found to ingest. Please check database JSON files.")

if __name__ == "__main__":
    ingest_data()
