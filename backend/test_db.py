import sys
from pathlib import Path
import asyncio
from dotenv import load_dotenv

# Add project root to path
sys.path.append(str(Path(__file__).parent.parent))

# Load .env
env_path = Path('.') / '.env'
load_dotenv(dotenv_path=env_path)
env_local_path = Path('.') / '.env.local'
load_dotenv(dotenv_path=env_local_path)

from backend.services.db import db_service

async def test_connection():
    print("--- Testing Supabase Connection ---")
    print(f"URL Configured: {'Yes' if db_service.url else 'No'}")
    print(f"Key Configured: {'Yes' if db_service.key else 'No'}")
    
    if not db_service.client:
        print("ERROR: Client not initialized. Check credentials in .env.local")
        return

    try:
        # Try a simple read
        print("\nAttempting to connect to 'novels' table...")
        novels = db_service.get_novels()
        print(f"SUCCESS! Connection established. Found {len(novels)} novels.")
    except Exception as e:
        print(f"\nERROR: Connection failed.\nDetails: {e}")
        print("\nTroubleshooting:")
        print("1. Check if SUPABASE_URL and SUPABASE_KEY are correct in .env.local")
        print("2. Check if Row Level Security (RLS) policies allow access.")

if __name__ == "__main__":
    asyncio.run(test_connection())
