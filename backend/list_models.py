import google.generativeai as genai
import os
from pathlib import Path
from dotenv import load_dotenv

# Load env vars
load_dotenv(dotenv_path=Path('.') / '.env')
load_dotenv(dotenv_path=Path('.') / '.env.local')

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    print("Error: GEMINI_API_KEY not found.")
else:
    genai.configure(api_key=api_key)
    print("--- Available Gemini Models ---")
    try:
        for m in genai.list_models():
            if 'generateContent' in m.supported_generation_methods:
                print(f"- {m.name}")
    except Exception as e:
        print(f"Error listing models: {e}")
