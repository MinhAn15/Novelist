import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import { storageService } from '../services/storageService';
import { Chapter, Novel } from '../types';
import { ArrowLeft, ArrowRight, List, Home } from 'lucide-react';

const PublicReader: React.FC = () => {
  const { chapterId } = useParams<{ chapterId: string }>();
  const [chapter, setChapter] = useState<Chapter | null>(null);
  const [novel, setNovel] = useState<Novel | null>(null);
  const [allChapters, setAllChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (!chapterId) return;
      window.scrollTo(0, 0); // Reset scroll on change
      
      const chap = await storageService.getChapterById(chapterId);
      if (chap) {
        setChapter(chap);
        const nov = await storageService.getNovelById(chap.novelId);
        setNovel(nov || null);
        
        // Get all chapters for navigation
        const chaps = await storageService.getChapters(chap.novelId);
        setAllChapters(chaps.filter(c => c.status !== 'DRAFT'));
      }
      setLoading(false);
    };
    fetchData();
  }, [chapterId]);

  if (loading) return (
      <div className="min-h-screen flex justify-center items-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-slate-900"></div>
      </div>
  );
  
  if (!chapter || !novel) return <div className="text-center py-20 text-xl">Không tìm thấy nội dung.</div>;

  const currentIndex = allChapters.findIndex(c => c.id === chapter.id);
  const prevChapter = currentIndex > 0 ? allChapters[currentIndex - 1] : null;
  const nextChapter = currentIndex < allChapters.length - 1 ? allChapters[currentIndex + 1] : null;

  return (
    <div className="min-h-screen bg-[#fdfbf7]"> {/* Paper background color */}
      
      {/* --- Sticky Navigation Bar --- */}
      <div className="sticky top-0 z-40 bg-[#fdfbf7]/95 backdrop-blur border-b border-stone-200/60 shadow-sm transition-all">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
            <Link to={`/novel/${novel.id}`} className="text-stone-500 hover:text-brand-700 flex items-center gap-2 transition-colors">
                <ArrowLeft size={18} />
                <span className="text-sm font-semibold uppercase tracking-wide hidden sm:inline">Mục lục</span>
            </Link>
            
            <h1 className="text-sm font-serif font-bold text-stone-800 truncate max-w-[200px] sm:max-w-md">
                {novel.title} <span className="font-normal text-stone-400 mx-2">/</span> {chapter.title}
            </h1>

            <Link to="/" className="text-stone-500 hover:text-brand-700 transition-colors">
                <Home size={18} />
            </Link>
        </div>
      </div>

      <div className="max-w-[65ch] mx-auto px-6 py-12 md:py-20">
        {/* --- Chapter Header --- */}
        <div className="text-center mb-16">
          <div className="text-xs font-bold tracking-[0.2em] text-stone-500 uppercase mb-4">
            Chương {chapter.order}
          </div>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-stone-900 leading-tight">
            {chapter.title}
          </h2>
        </div>

        {/* --- Main Content --- */}
        {/* Typography optimized for long-form reading: Serif, size LG, Leading Relaxed, Dark Stone Color */}
        <article className="prose prose-lg prose-stone md:prose-xl prose-headings:font-serif prose-headings:text-stone-900 prose-p:text-stone-800 prose-p:leading-8 prose-p:mb-6 font-serif">
          <ReactMarkdown>
            {chapter.editedContent || chapter.rawContent}
          </ReactMarkdown>
        </article>

        {/* --- Ornamental Break --- */}
        <div className="my-16 flex justify-center items-center gap-4 opacity-30">
            <div className="h-px w-16 bg-stone-900"></div>
            <div className="w-2 h-2 rounded-full bg-stone-900"></div>
            <div className="h-px w-16 bg-stone-900"></div>
        </div>

        {/* --- Footer Navigation --- */}
        <div className="grid grid-cols-2 gap-4 pt-8 border-t border-stone-200">
          {prevChapter ? (
            <Link 
              to={`/read/${prevChapter.id}`}
              className="flex flex-col items-start p-4 rounded-lg hover:bg-stone-100 transition-colors group text-left"
            >
              <div className="flex items-center gap-2 text-stone-400 text-xs font-bold uppercase mb-1 group-hover:text-brand-600">
                 <ArrowLeft size={14} /> Chương trước
              </div>
              <div className="font-serif font-medium text-stone-800 group-hover:text-brand-700 line-clamp-1">
                {prevChapter.title}
              </div>
            </Link>
          ) : <div />}

          {nextChapter ? (
            <Link 
              to={`/read/${nextChapter.id}`}
              className="flex flex-col items-end p-4 rounded-lg hover:bg-stone-100 transition-colors group text-right"
            >
              <div className="flex items-center gap-2 text-stone-400 text-xs font-bold uppercase mb-1 group-hover:text-brand-600">
                 Chương sau <ArrowRight size={14} />
              </div>
              <div className="font-serif font-medium text-stone-800 group-hover:text-brand-700 line-clamp-1">
                {nextChapter.title}
              </div>
            </Link>
          ) : <div />}
        </div>
        
      </div>
    </div>
  );
};

export default PublicReader;