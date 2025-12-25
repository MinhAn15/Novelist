from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Optional, List
from .services.gemini import translate_text
from .services.crawler import crawler
from .services.db import db_service
from .config import config

app = FastAPI()

# --- Models ---
class TranslationRequest(BaseModel):
    text: str
    target_language: str = "Vietnamese"

class CrawlRequest(BaseModel):
    url: str

class Novel(BaseModel):
    id: Optional[str] = None
    title: str
    author: Optional[str] = None
    description: Optional[str] = None
    cover_url: Optional[str] = None
    status: str = 'draft'
    genre: str = 'General'

class Chapter(BaseModel):
    id: Optional[str] = None
    novel_id: str
    title: str
    content: Optional[str] = None # content
    translated_content: Optional[str] = None # translated_content
    chapter_number: int
    status: str = 'draft'

# --- Routes ---

@app.get("/")
def read_root():
    return {"message": "AI Novelist Studio Backend is running"}

# AI Route
@app.post("/api/translate")
async def translate_chapter(request: TranslationRequest):
    if not request.text:
        raise HTTPException(status_code=400, detail="Text is required")
    translated_text = await translate_text(request.text, request.target_language)
    return {"translated_text": translated_text}

# Crawler Route
@app.post("/api/crawl")
async def crawl_chapter(request: CrawlRequest):
    data = await crawler.crawl_url(request.url)
    if "error" in data:
         raise HTTPException(status_code=400, detail=data["error"])
    return data

# DB Routes - Novels
@app.get("/api/novels")
def get_novels():
    return db_service.get_novels()

@app.get("/api/novels/{id}")
def get_novel(id: str):
    data = db_service.get_novel_by_id(id)
    if not data:
        raise HTTPException(status_code=404, detail="Novel not found")
    return data

@app.post("/api/novels")
def save_novel(novel: Novel):
    # Convert Pydantic model to dict, exclude None for creates if Supabase generates IDs
    data = novel.dict(exclude_unset=True) 
    return db_service.save_novel(data)

# DB Routes - Chapters
@app.get("/api/novels/{novel_id}/chapters")
def get_chapters(novel_id: str):
    return db_service.get_chapters(novel_id)

@app.get("/api/chapters/{id}")
def get_chapter(id: str):
    data = db_service.get_chapter_by_id(id)
    if not data:
        raise HTTPException(status_code=404, detail="Chapter not found")
    return data

@app.post("/api/chapters")
def save_chapter(chapter: Chapter):
    data = chapter.dict(exclude_unset=True)
    return db_service.save_chapter(data)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
