
import os
import chromadb
from chromadb.utils import embedding_functions
from typing import List, Dict, Any

class VectorDBService:
    def __init__(self, persistence_path: str = "vectordb_store"):
        """
        Initialize the Vector DB Service with ChromaDB.
        Args:
            persistence_path: Directory to store the vector database locally.
        """
        self.persistence_path = os.path.join(os.path.dirname(__file__), persistence_path)
        
        # Ensure the directory exists
        if not os.path.exists(self.persistence_path):
            os.makedirs(self.persistence_path)
            
        self.client = chromadb.PersistentClient(path=self.persistence_path)
        
        # Use default embedding function (ONNX or lightweight)
        try:
            self.embedding_fn = embedding_functions.DefaultEmbeddingFunction()
        except Exception:
            # Fallback for some environments
             self.embedding_fn = embedding_functions.SentenceTransformerEmbeddingFunction(model_name="all-MiniLM-L6-v2")
        
        # Get or create the collection for AgriTech
        self.collection = self.client.get_or_create_collection(
            name="agritech_knowledge_base",
            embedding_function=self.embedding_fn,
            metadata={"description": "Agricultural knowledge base for diseases, fertilizers, and pesticides"}
        )
        
    def add_documents(self, documents: List[str], metadatas: List[Dict[str, Any]], ids: List[str]):
        """
        Add documents to the knowledge base.
        """
        if not documents:
            return
            
        print(f"Adding {len(documents)} documents to Vector DB...")
        self.collection.add(
            documents=documents,
            metadatas=metadatas,
            ids=ids
        )
        print("Documents added successfully.")
        
    def search(self, query: str, n_results: int = 3) -> Dict[str, Any]:
        """
        Search for relevant documents.
        """
        results = self.collection.query(
            query_texts=[query],
            n_results=n_results
        )
        return results

    def count(self):
        """Return the number of documents in the DB."""
        return self.collection.count()

    def clear_db(self):
        """Deletes and recreates the collection (useful for re-ingestion)."""
        self.client.delete_collection("agritech_knowledge_base")
        self.collection = self.client.get_or_create_collection(
            name="agritech_knowledge_base",
            embedding_function=self.embedding_fn
        )
