import asyncio
import sys
from pathlib import Path
from dotenv import load_dotenv

sys.path.append(str(Path(__file__).parent.parent))
load_dotenv(dotenv_path=Path('.') / '.env')
load_dotenv(dotenv_path=Path('.') / '.env.local')

from backend.services.db import db_service

async def clean_db():
    print("--- Cleaning DB ---")
    if not db_service.client:
        print("No DB connected.")
        return

    # Delete Debug Chapter 999
    try:
        print("Deleting Chapter 999...")
        res = db_service.client.table("chapters").delete().eq("chapter_number", 999).execute()
        print(f"Deleted: {res.data}")
    except Exception as e:
        print(f"Error deleting chapter 999: {e}")

if __name__ == "__main__":
    asyncio.run(clean_db())
