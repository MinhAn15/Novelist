from supabase import create_client, Client
from ..config import config

class SupabaseService:
    def __init__(self):
        self.url = config.SUPABASE_URL
        self.key = config.SUPABASE_KEY
        self.client: Client = None
        
        if self.url and self.key:
            self.client = create_client(self.url, self.key)
        else:
            print("Warning: Supabase credentials not found. DB operations will fail.")

    def get_novels(self):
        if not self.client: return []
        response = self.client.table("novels").select("*").execute()
        return response.data

    def get_novel_by_id(self, novel_id: str):
        if not self.client: return None
        response = self.client.table("novels").select("*").eq("id", novel_id).execute()
        return response.data[0] if response.data else None
    
    def save_novel(self, novel_data: dict):
        if not self.client: return None
        try:
            print(f"DEBUG: Saving novel data: {novel_data}")
            if 'id' not in novel_data:
                response = self.client.table("novels").insert(novel_data).execute()
            else:
                response = self.client.table("novels").upsert(novel_data).execute()
                
            print(f"DEBUG: Supabase Response: {response}")
            return response.data[0] if response.data else None
        except Exception as e:
            print(f"ERROR in save_novel: {e}")
            return None

    def get_chapters(self, novel_id: str):
        if not self.client: return []
        # sort logic handles in python
        response = self.client.table("chapters").select("*").eq("novel_id", novel_id).execute()
        return sorted(response.data, key=lambda x: x.get('chapter_number', 0))

    def get_chapter_by_id(self, chapter_id: str):
        if not self.client: return None
        try:
            response = self.client.table("chapters").select("*").eq("id", chapter_id).execute()
            return response.data[0] if response.data else None
        except Exception as e:
            # Likely invalid UUID format
            print(f"Warning: Fetch chapter failed {e}")
            return None

    def save_chapter(self, chapter_data: dict):
        if not self.client: return None
        # Remove try/except to allow FastAPI to show the real error (500)
        print(f"DEBUG: Saving chapter data: {chapter_data}")
        
        if 'id' not in chapter_data:
             # Force INSERT for new records to ensure return
             response = self.client.table("chapters").insert(chapter_data).execute()
        else:
             response = self.client.table("chapters").upsert(chapter_data).execute()
             
        print(f"DEBUG: Supabase Response: {response}")
        return response.data[0] if response.data else None

db_service = SupabaseService()
