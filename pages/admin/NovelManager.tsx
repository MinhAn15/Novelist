import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { storageService } from '../../services/storageService';
import { Novel, Chapter } from '../../types';
import { Plus, GripVertical, FileText, ArrowLeft } from 'lucide-react';

const NovelManager: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [novel, setNovel] = useState<Novel | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);

  useEffect(() => {
    const load = async () => {
      if (id) {
        const n = await storageService.getNovelById(id);
        const c = await storageService.getChapters(id);
        setNovel(n || null);
        setChapters(c);
      }
    };
    load();
  }, [id]);

  const handleAddChapter = async () => {
    if (!novel) return;
    const nextOrder = chapters.length > 0 ? Math.max(...chapters.map(c => c.order)) + 1 : 1;
    
    const newChapter: Chapter = {
      id: `chap-${Date.now()}`,
      novelId: novel.id,
      title: `Chapter ${nextOrder}`,
      order: nextOrder,
      rawContent: '',
      editedContent: '',
      status: 'DRAFT' as any,
      updatedAt: Date.now()
    };
    
    const savedChapter = await storageService.saveChapter(newChapter);
    
    if (savedChapter) {
        navigate(`/admin/editor/${savedChapter.id}`);
    } else {
        alert("Failed to create chapter in database.");
    }
  };

  if (!novel) return <div>Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto">
      <Link to="/admin" className="text-gray-500 hover:text-gray-900 flex items-center gap-2 mb-6">
        <ArrowLeft size={18} /> Back to Dashboard
      </Link>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex justify-between items-start">
            <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">{novel.title}</h1>
                <p className="text-gray-500">{novel.description}</p>
            </div>
            <div className="text-right">
                <span className="inline-block bg-gray-100 rounded-full px-3 py-1 text-sm font-semibold text-gray-700">
                    {novel.genre}
                </span>
            </div>
        </div>
      </div>

      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Chapters</h2>
        <button 
            onClick={handleAddChapter}
            className="flex items-center gap-2 bg-brand-600 text-white px-4 py-2 rounded shadow hover:bg-brand-700 transition-colors"
        >
            <Plus size={18} /> Add Chapter
        </button>
      </div>

      <div className="space-y-3">
        {chapters.map((chapter) => (
          <div key={chapter.id} className="bg-white p-4 rounded-lg border border-gray-200 flex items-center justify-between hover:shadow-sm transition-shadow">
            <div className="flex items-center gap-4">
                <GripVertical className="text-gray-300 cursor-move" />
                <div>
                    <h3 className="font-medium text-gray-900">Chapter {chapter.order}: {chapter.title}</h3>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mt-1">
                        <span className={`px-2 py-0.5 rounded-sm ${chapter.status === 'PUBLISHED' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                            {chapter.status}
                        </span>
                        <span>Last updated: {new Date(chapter.updatedAt).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>
            <Link 
                to={`/admin/editor/${chapter.id}`}
                className="p-2 text-gray-400 hover:text-brand-600 transition-colors"
                title="Edit Chapter"
            >
                <FileText size={20} />
            </Link>
          </div>
        ))}
        {chapters.length === 0 && (
            <div className="text-center py-12 bg-gray-50 rounded border border-dashed border-gray-300 text-gray-500">
                No chapters yet. Start writing!
            </div>
        )}
      </div>
    </div>
  );
};

export default NovelManager;