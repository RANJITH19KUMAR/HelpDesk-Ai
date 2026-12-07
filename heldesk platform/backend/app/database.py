import os
from pymongo import MongoClient
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
MONGODB_DB_NAME = os.getenv("MONGODB_DB_NAME", "ai_itsm_helpdesk")

client = None
db = None

def get_database():
    global client, db
    if db is None:
        try:
            client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=4000)
            db = client[MONGODB_DB_NAME]
            # Quick ping to verify connection
            client.admin.command('ping')
            print(f"[Database] Connected successfully to MongoDB: {MONGODB_DB_NAME}")
        except Exception as e:
            print(f"[Database] Warning: MongoDB connection failed: {e}")
            print("[Database] Operating in fallback mode or check MONGODB_URI in .env")
            # Return db object anyway, PyMongo will attempt lazy reconnection
            if client is None:
                client = MongoClient(MONGODB_URI)
            db = client[MONGODB_DB_NAME]
    return db

# Collections helper
def get_collections():
    database = get_database()
    return {
        "tickets": database["tickets"],
        "knowledge_articles": database["knowledge_articles"],
        "provisioning_requests": database["provisioning_requests"],
        "chat_history": database["chat_history"],
    }
