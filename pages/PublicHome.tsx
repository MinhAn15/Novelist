import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { storageService } from '../services/storageService';
import { Novel, NovelStatus } from '../types';
import { Book, User, Star } from 'lucide-react';

const PublicHome: React.FC = () => {
  const [novels, setNovels] = useState<Novel[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNovels = async () => {
      const allNovels = await storageService.getNovels();
      // Filter only published novels
      setNovels(allNovels.filter(n => n.status === NovelStatus.PUBLISHED));
      setLoading(false);
    };
    fetchNovels();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Hero Section */}
      <section className="text-center py-12 px-4">
        <h1 className="text-4xl md:text-5xl font-serif font-bold text-slate-900 mb-6 tracking-tight">
          Thư Viện Truyện AI
        </h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto font-light leading-relaxed">
          Khám phá những câu chuyện được biên tập tỉ mỉ bởi trí tuệ nhân tạo và sức sáng tạo của con người.
        </p>
      </section>

      {/* Grid List */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 px-4">
        {novels.length === 0 ? (
          <div className="col-span-full text-center py-16 bg-white rounded-2xl border border-dashed border-gray-300">
            <Book className="mx-auto h-12 w-12 text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900">Chưa có truyện nào được xuất bản</h3>
            <p className="text-gray-500 mt-2">Hãy quay lại sau nhé!</p>
          </div>
        ) : (
          novels.map((novel) => (
            <Link key={novel.id} to={`/novel/${novel.id}`} className="group block h-full">
              <div className="bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 overflow-hidden h-full flex flex-col">
                {/* Cover Image Container */}
                <div className="aspect-[2/3] overflow-hidden relative bg-gray-100">
                  {novel.coverImage ? (
                    <img 
                      src={novel.coverImage} 
                      alt={novel.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-300">
                      <Book size={64} strokeWidth={1} />
                    </div>
                  )}
                  <div className="absolute top-3 left-3">
                    <span className="bg-white/95 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold text-slate-800 shadow-sm uppercase tracking-wider">
                      {novel.genre}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-lg font-bold text-slate-900 font-serif leading-tight mb-2 line-clamp-2 group-hover:text-brand-600 transition-colors">
                    {novel.title}
                  </h3>
                  
                  <div className="flex items-center text-sm text-slate-500 mb-4">
                    <User size={14} className="mr-1.5" />
                    <span className="line-clamp-1">{novel.author}</span>
                  </div>

                  <p className="text-sm text-slate-600 line-clamp-3 mb-4 flex-1">
                    {novel.description}
                  </p>

                  <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                    <div className="flex text-yellow-400">
                        {[1,2,3,4,5].map(i => <Star key={i} size={12} fill="currentColor" />)}
                    </div>
                    <span className="text-xs font-semibold text-brand-600 group-hover:translate-x-1 transition-transform">
                      Đọc ngay &rarr;
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </section>
    </div>
  );
};

export default PublicHome;