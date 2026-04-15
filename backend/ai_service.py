import os
from dotenv import load_dotenv
from google import genai

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise ValueError("GEMINI_API_KEY is not set in the environment.")

client = genai.Client(api_key=GEMINI_API_KEY)

MODEL_NAME = "gemini-2.5-flash"


def analyze_operations_text(user_text: str) -> str:
    prompt = f"""
You are an AI assistant for server and network operations.

Given the following operational text, do these tasks:
1. Summarize it in 2-3 sentences.
2. Identify the likely issue category.
3. Suggest 2 immediate next troubleshooting actions.

Operational text:
{user_text}
"""

    response = client.models.generate_content(
        model=MODEL_NAME,
        contents=prompt
    )

    return (response.text or "").strip()
