export enum NovelStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  ARCHIVED = 'ARCHIVED'
}

export enum ChapterStatus {
  DRAFT = 'DRAFT',
  EDITED = 'EDITED',
  PUBLISHED = 'PUBLISHED'
}

export interface Novel {
  id: string;
  title: string;
  author: string;
  description: string;
  coverImage?: string;
  genre: string;
  status: NovelStatus;
  createdAt: number;
}

export interface Chapter {
  id: string;
  novelId: string;
  title: string;
  order: number;
  rawContent: string;
  editedContent: string;
  imagePrompt?: string;
  status: ChapterStatus;
  updatedAt: number;
}

export interface EditorState {
  isProcessing: boolean;
  error: string | null;
  activeTab: 'raw' | 'edited' | 'preview';
}