import os
from dotenv import load_dotenv

from pathlib import Path

# Load .env first, then .env.local (overriding is standard behavior in some frameworks, 
# but here we just want to ensure we get variables)
env_path = Path('.') / '.env'
load_dotenv(dotenv_path=env_path)

env_local_path = Path('.') / '.env.local'
load_dotenv(dotenv_path=env_local_path)

class Config:
    GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
    SUPABASE_URL = os.getenv("SUPABASE_URL")
    SUPABASE_KEY = os.getenv("SUPABASE_KEY")

config = Config()
