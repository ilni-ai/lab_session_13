import os
from dotenv import load_dotenv
from pymongo import AsyncMongoClient

load_dotenv()

MONGODB_URI = os.getenv("MONGODB_URI")
DB_NAME = os.getenv("DB_NAME", "lab_session_13_db")

if not MONGODB_URI:
    raise ValueError("MONGODB_URI is not set in the environment.")

client = AsyncMongoClient(MONGODB_URI)
db = client[DB_NAME]

requests_collection = db["requests"]
metrics_collection = db["metrics"]
