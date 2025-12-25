import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { storageService } from '../../services/storageService';
import { Novel, Chapter } from '../../types';
import { Plus, GripVertical, FileText, ArrowLeft, Edit, Save, X, Image as ImageIcon } from 'lucide-react';

const NovelManager: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [novel, setNovel] = useState<Novel | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Novel>>({});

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

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8 relative">
        {isEditing && novel ? (
            <div className="space-y-4">
                <div className="flex gap-4">
                    <div className="flex-1 space-y-4 leading-none">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Tên truyện</label>
                            <input 
                                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-brand-500 focus:border-brand-500" 
                                value={editForm.title || ''}
                                onChange={e => setEditForm({...editForm, title: e.target.value})}
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Tác giả</label>
                                <input 
                                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" 
                                    value={editForm.author || ''}
                                    onChange={e => setEditForm({...editForm, author: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Thể loại</label>
                                <input 
                                    className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm" 
                                    value={editForm.genre || ''}
                                    placeholder="Tiên Hiệp, Ngôn Tình..."
                                    onChange={e => setEditForm({...editForm, genre: e.target.value})}
                                />
                            </div>
                        </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Link Ảnh Bìa (URL)</label>
                            <div className="flex gap-2">
                                <input 
                                    className="flex-1 border border-gray-300 rounded-md px-3 py-2 text-sm font-mono text-gray-600" 
                                    value={editForm.coverImage || ''}
                                    placeholder="https://example.com/image.jpg"
                                    onChange={e => setEditForm({...editForm, coverImage: e.target.value})}
                                />
                                {editForm.coverImage && (
                                    <img src={editForm.coverImage} className="w-10 h-10 object-cover rounded border border-gray-200" alt="Preview"/>
                                )}
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Giới thiệu</label>
                            <textarea 
                                className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm h-24 resize-none" 
                                value={editForm.description || ''}
                                onChange={e => setEditForm({...editForm, description: e.target.value})}
                            />
                        </div>
                    </div>
                </div>
                <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                     <button 
                        onClick={() => setIsEditing(false)}
                        className="flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:bg-gray-100 rounded"
                    >
                        <X size={16}/> Cancel
                    </button>
                    <button 
                        onClick={async () => {
                            if (!novel) return;
                            const updated = { ...novel, ...editForm };
                            await storageService.saveNovel(updated);
                            setNovel(updated);
                            setIsEditing(false);
                        }}
                        className="flex items-center gap-1 px-4 py-1.5 text-sm bg-brand-600 text-white rounded hover:bg-brand-700 font-medium"
                    >
                        <Save size={16}/> Save Changes
                    </button>
                </div>
            </div>
        ) : (
            <div className="flex gap-6">
                 {/* Cover Image */}
                 <div className="w-32 h-44 shrink-0 bg-gray-100 rounded-lg overflow-hidden border border-gray-200 relative group">
                    {novel.coverImage ? (
                        <img src={novel.coverImage} className="w-full h-full object-cover" alt={novel.title} />
                    ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 gap-2">
                             <ImageIcon size={32} strokeWidth={1.5}/>
                             <span className="text-xs">No Cover</span>
                        </div>
                    )}
                 </div>
                 
                 {/* Info */}
                 <div className="flex-1">
                    <div className="flex justify-between items-start">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 mb-1">{novel.title}</h1>
                            <div className="flex items-center gap-3 text-sm text-gray-600 mb-4">
                                <span className="font-medium flex items-center gap-1">
                                    {novel.author}
                                </span>
                                <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                                <span className="bg-gray-100 px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wide text-gray-500">
                                    {novel.genre}
                                </span>
                                 <span className="w-1 h-1 rounded-full bg-gray-300"></span>
                                 <span className={novel.status === 'PUBLISHED' ? 'text-green-600 font-medium' : 'text-orange-500'}>
                                    {novel.status}
                                 </span>
                            </div>
                        </div>
                        <button 
                            onClick={() => {
                                setEditForm(novel);
                                setIsEditing(true);
                            }}
                            className="text-gray-400 hover:text-brand-600 p-2 rounded-full hover:bg-brand-50 transition-all"
                            title="Edit Details"
                        >
                            <Edit size={20} />
                        </button>
                    </div>
                    <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line max-w-2xl">
                        {novel.description || <span className="italic text-gray-400">No description yet.</span>}
                    </p>
                </div>
            </div>
        )}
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