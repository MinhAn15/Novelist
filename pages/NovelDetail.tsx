import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { Novel, Chapter, ChapterStatus } from '../types';
import { BookOpen, Calendar, Clock, User, List, ArrowLeft } from 'lucide-react';

const NovelDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [novel, setNovel] = useState<Novel | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      if (!id) return;
      const n = await storageService.getNovelById(id);
      const c = await storageService.getChapters(id);
      
      setNovel(n || null);
      // Only show published/edited chapters, hide drafts
      setChapters(c.filter(ch => ch.status !== ChapterStatus.DRAFT));
      setLoading(false);
    };
    fetch();
  }, [id]);

  if (loading) return <div className="p-12 text-center text-gray-500">Đang tải thông tin truyện...</div>;
  if (!novel) return <div className="p-12 text-center text-gray-500">Không tìm thấy truyện.</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 pb-12">
      <Link to="/" className="inline-flex items-center text-slate-500 hover:text-brand-600 mb-6 transition-colors text-sm font-medium">
        <ArrowLeft size={16} className="mr-1" /> Quay lại Thư viện
      </Link>

      {/* Header Info */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-10">
        <div className="md:flex">
          {/* Cover */}
          <div className="md:w-80 shrink-0 bg-gray-200 relative min-h-[400px]">
             {novel.coverImage ? (
               <img src={novel.coverImage} alt={novel.title} className="w-full h-full object-cover absolute inset-0" />
             ) : (
               <div className="flex items-center justify-center h-full text-gray-400 bg-gray-100">
                  <BookOpen size={48} />
               </div>
             )}
          </div>
          
          {/* Details */}
          <div className="p-8 md:p-10 flex flex-col justify-center flex-1">
            <div className="flex items-center gap-2 mb-4">
               <span className="px-3 py-1 rounded-full bg-brand-50 text-brand-700 text-xs font-bold uppercase tracking-wide">
                 {novel.genre}
               </span>
               <span className="text-gray-400 text-xs">•</span>
               <span className="text-gray-500 text-xs font-medium">
                 {new Date(novel.createdAt).toLocaleDateString()}
               </span>
            </div>

            <h1 className="text-3xl md:text-5xl font-serif font-bold text-slate-900 mb-4 leading-tight">
              {novel.title}
            </h1>

            <div className="flex items-center gap-6 text-slate-600 mb-8 border-b border-gray-100 pb-8">
              <div className="flex items-center gap-2 font-medium">
                <User size={18} className="text-brand-500" /> 
                {novel.author}
              </div>
              <div className="flex items-center gap-2">
                <List size={18} className="text-brand-500" /> 
                {chapters.length} Chương
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-sm font-bold text-slate-900 uppercase mb-2">Giới thiệu</h3>
              <p className="text-slate-600 leading-relaxed whitespace-pre-line">
                {novel.description}
              </p>
            </div>

            {chapters.length > 0 ? (
              <Link 
                to={`/read/${chapters[0].id}`}
                className="inline-flex items-center justify-center px-8 py-3.5 bg-slate-900 text-white font-medium rounded-xl hover:bg-brand-600 transition-all shadow-lg shadow-slate-200 hover:shadow-brand-200 w-fit"
              >
                <BookOpen size={18} className="mr-2" />
                Đọc Truyện Ngay
              </Link>
            ) : (
                <button disabled className="px-8 py-3.5 bg-gray-100 text-gray-400 font-medium rounded-xl cursor-not-allowed w-fit">
                    Chưa có chương mới
                </button>
            )}
          </div>
        </div>
      </div>

      {/* Chapter List */}
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-serif font-bold text-slate-900">Danh sách chương</h3>
            <span className="text-sm text-gray-500">Mới nhất &darr;</span>
        </div>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden divide-y divide-gray-100">
          {chapters.length === 0 ? (
            <div className="p-8 text-center text-gray-500">Tác giả đang cập nhật chương mới...</div>
          ) : (
            chapters.map((chapter) => (
              <Link 
                key={chapter.id} 
                to={`/read/${chapter.id}`}
                className="flex items-center justify-between p-5 hover:bg-brand-50 transition-colors group"
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center font-bold text-sm group-hover:bg-white group-hover:text-brand-600 group-hover:shadow-sm transition-all">
                    {chapter.order}
                  </div>
                  <div>
                    <h4 className="text-lg font-medium text-slate-800 group-hover:text-brand-700 transition-colors">
                        {chapter.title}
                    </h4>
                    <span className="text-xs text-gray-400 mt-1 block group-hover:text-brand-400">
                        Cập nhật: {new Date(chapter.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-gray-400 text-sm group-hover:translate-x-1 transition-transform">
                  <span>Đọc</span>
                  <BookOpen size={14} />
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default NovelDetail;