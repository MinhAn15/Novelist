import asyncio
import os
import sys
from pathlib import Path
from dotenv import load_dotenv

# Add project root to path
sys.path.append(str(Path(__file__).parent.parent))

# Load env vars
load_dotenv(dotenv_path=Path('.') / '.env')
load_dotenv(dotenv_path=Path('.') / '.env.local')

from backend.services.db import db_service

async def debug_insert():
    print("--- DEBUG: Testing DB Insert ---")
    
    # 1. Fetch Novels
    print("1. Fetching Novels...")
    novels = db_service.get_novels()
    if not novels:
        print("FAIL: No novels found. Please create a novel via SQL or check DB connection.")
        return

    novel = novels[0]
    print(f"   Using Novel: {novel.get('title')} (ID: {novel.get('id')})")
    
    # 2. Prepare Chapter Data
    chapter_data = {
        "novel_id": novel.get('id'),
        "title": "Debug Chapter",
        "chapter_number": 999,
        "content": "Debug Content",
        "status": "draft"
    }
    
    # 3. Try Insert via Service
    print(f"2. Attempting to insert chapter via db_service: {chapter_data}")
    try:
        # Call the actual service method we fixed
        res_data = db_service.save_chapter(chapter_data)
        
        if res_data:
            print("\nSUCCESS! Insert worked.")
            print(f"Returned Data: {res_data}")
        else:
            print("\nFAIL: Insert returned None/Empty.")
        
    except Exception as e:
        print(f"\nCRITICAL FAILURE during insert: {e}")
        print("Possible causes:")
        print("- RLS Policy blocks insert (Did you run fix_rls.sql?)")
        print("- Invalid UUID (Frontend sending bad ID?)")
        print("- Constraint violation (missing fields?)")


if __name__ == "__main__":
    asyncio.run(debug_insert())
