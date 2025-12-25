import { Novel, Chapter, NovelStatus, ChapterStatus } from '../types';

const API_BASE = '/api';

// Helper to delay for realism
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const mapNovelFromDB = (dbNovel: any): Novel => ({
  id: dbNovel.id,
  title: dbNovel.title,
  author: dbNovel.author || 'Unknown',
  description: dbNovel.description || '',
  coverImage: dbNovel.cover_url,
  genre: dbNovel.genre || 'General', 
  status: (dbNovel.status ? dbNovel.status.toUpperCase() : NovelStatus.DRAFT) as NovelStatus,
  createdAt: dbNovel.created_at ? new Date(dbNovel.created_at).getTime() : Date.now(),
});

const mapChapterFromDB = (dbChapter: any): Chapter => {
  if (!dbChapter) throw new Error("Cannot map null chapter from DB");
  return {
    id: dbChapter.id,
    novelId: dbChapter.novel_id,
    title: dbChapter.title,
    order: dbChapter.chapter_number,
    rawContent: dbChapter.content || '',
    editedContent: dbChapter.translated_content || '',
    imagePrompt: '', 
    status: (dbChapter.status ? dbChapter.status.toUpperCase() : ChapterStatus.DRAFT) as ChapterStatus,
    updatedAt: dbChapter.updated_at ? new Date(dbChapter.updated_at).getTime() : Date.now(),
  };
};

export const storageService = {
  // --- Novels ---
  async getNovels(): Promise<Novel[]> {
    try {
      const res = await fetch(`${API_BASE}/novels`);
      if (!res.ok) throw new Error('Failed to fetch novels');
      const data = await res.json();
      return data.map(mapNovelFromDB);
    } catch (error) {
       console.error(error);
       return [];
    }
  },

  async getNovelById(id: string): Promise<Novel | undefined> {
    try {
      const res = await fetch(`${API_BASE}/novels/${id}`);
      if (!res.ok) return undefined;
      const data = await res.json();
      return mapNovelFromDB(data);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  },

  async saveNovel(novel: Novel): Promise<Novel | null> {
    const payload = {
        ...novel,
        // Ensure ID is null if it's new/empty so Supabase generates it, or pass UUID if exists
        id: novel.id.startsWith('novel-') ? undefined : novel.id 
    };
    
    try {
      const res = await fetch(`${API_BASE}/novels`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const text = await res.text();
        console.error("Backend Error:", text);
        throw new Error("Failed to save novel: " + text);
      }
      const data = await res.json();
      return mapNovelFromDB(data);
    } catch (e) {
      console.error(e);
      return null;
    }
  },

  // --- Chapters ---
  async getChapters(novelId: string): Promise<Chapter[]> {
    try {
      const res = await fetch(`${API_BASE}/novels/${novelId}/chapters`);
      if (!res.ok) throw new Error('Failed to fetch chapters');
      const data = await res.json();
      return data.map(mapChapterFromDB);
    } catch (error) {
      console.error(error);
      return [];
    }
  },

  async getChapterById(chapterId: string): Promise<Chapter | undefined> {
    try {
      const res = await fetch(`${API_BASE}/chapters/${chapterId}`);
      if (!res.ok) return undefined;
      const data = await res.json();
      return mapChapterFromDB(data);
    } catch (error) {
      console.error(error);
      return undefined;
    }
  },

  async saveChapter(chapter: Chapter): Promise<Chapter | null> {
    const payload = {
         ...chapter,
         // Backend expects explicit mapping if needed, but Pydantic should handle matching fields
         content: chapter.rawContent, // Map Frontend 'rawContent' to Backend 'content'
         translated_content: chapter.editedContent, // Map Frontend 'editedContent' to Backend 'translated_content'
         chapter_number: chapter.order, // Map Frontend 'order' to Backend 'chapter_number'
         novel_id: chapter.novelId // camelCase to snake_case? No, Pydantic model uses novel_id (snake_case)
    };
    
    // Validate/Map Status to DB constraint (lowercase, valid enum)
    let dbStatus = 'draft';
    const s = chapter.status.toUpperCase();
    if (s === 'PUBLISHED') dbStatus = 'published';
    else if (s === 'EDITED') dbStatus = 'translating'; // or 'draft' if strict
    else dbStatus = 'draft';

    const dbPayload = {
      id: chapter.id.startsWith('chap-') ? undefined : chapter.id,
      novel_id: chapter.novelId,
      title: chapter.title,
      content: chapter.rawContent,
      translated_content: chapter.editedContent,
      chapter_number: chapter.order,
      status: dbStatus
    };

    try {
      const res = await fetch(`${API_BASE}/chapters`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dbPayload),
      });
      
      if (!res.ok) {
         const text = await res.text();
         console.error("Backend Error:", text);
         throw new Error("Failed to save chapter: " + text);
      }
      const data = await res.json();
      if (!data) throw new Error("Backend returned no data");
      return mapChapterFromDB(data);
    } catch (e) {
      console.error(e);
      return null;
    }
  },

  // Deprecated Seed Data (No longer needed with real DB)
  seedData: () => {
     console.log("Seeding is now handled by initial DB setup or Admin UI");
  }
};