import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { storageService } from '../../services/storageService';
import { Novel, NovelStatus } from '../../types';
import { Plus, Edit2, Trash2, Send } from 'lucide-react';

const AdminDashboard: React.FC = () => {
  const [novels, setNovels] = useState<Novel[]>([]);
  
  useEffect(() => {
    // Seed data for first run
    storageService.seedData();
    
    const load = async () => {
      const data = await storageService.getNovels();
      setNovels(data);
    };
    load();
  }, []);

  const handleCreateNovel = async () => {
    const title = prompt("Enter Novel Title:");
    if (!title) return;
    
    const newNovel: Novel = {
      id: `novel-${Date.now()}`,
      title,
      author: 'Unknown',
      description: 'New novel description...',
      genre: 'General',
      status: NovelStatus.DRAFT,
      createdAt: Date.now()
    };
    
    const savedNovel = await storageService.saveNovel(newNovel);
    
    if (savedNovel) {
       setNovels([...novels, savedNovel]);
    } else {
       alert("Failed to create novel in database.");
       // Optimistic fallback or error handling
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
        <button 
          onClick={handleCreateNovel}
          className="flex items-center gap-2 bg-brand-600 text-white px-4 py-2 rounded-lg hover:bg-brand-700 transition-colors shadow-sm"
        >
          <Plus size={18} /> New Novel
        </button>
      </div>

      <div className="bg-white rounded-lg shadow border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Author</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {novels.map((novel) => (
              <tr key={novel.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium text-gray-900">{novel.title}</div>
                  <div className="text-sm text-gray-500">{novel.genre}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    novel.status === NovelStatus.PUBLISHED ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {novel.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {novel.author}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <Link to={`/admin/novel/${novel.id}`} className="text-brand-600 hover:text-brand-900 inline-flex items-center gap-1 mr-4">
                    <Edit2 size={16} /> Manage
                  </Link>
                  {novel.status === NovelStatus.DRAFT && (
                    <button 
                        onClick={async () => {
                            const updated = { ...novel, status: NovelStatus.PUBLISHED };
                            await storageService.saveNovel(updated);
                            setNovels(novels.map(n => n.id === novel.id ? updated : n));
                        }}
                        className="text-green-600 hover:text-green-900 inline-flex items-center gap-1"
                    >
                        <Send size={16} /> Publish
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {novels.length === 0 && (
           <div className="p-8 text-center text-gray-500">No novels found. Create one to get started.</div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;