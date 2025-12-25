import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { storageService } from '../../services/storageService';
import { editNovelText } from '../../services/geminiService';
import { Chapter, ChapterStatus } from '../../types';
import { Save, Sparkles, Image as ImageIcon, ArrowLeft, RefreshCw, Send, BookOpen } from 'lucide-react';

const Editor: React.FC = () => {
  const { chapterId } = useParams<{ chapterId: string }>();
  const navigate = useNavigate();
  
  const [chapter, setChapter] = useState<Chapter | null>(null);
  
  // Content States
  const [title, setTitle] = useState('');
  const [order, setOrder] = useState(0);
  const [rawContent, setRawContent] = useState(''); // Cột trái
  const [editedContent, setEditedContent] = useState(''); // Cột phải (phần trên)
  const [generatedPrompt, setGeneratedPrompt] = useState(''); // Cột phải (phần dưới)
  
  // UI States
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCrawling, setIsCrawling] = useState(false); // New State
  const [crawlUrl, setCrawlUrl] = useState(''); // New State
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    const load = async () => {
      if (!chapterId) return;
      // Handle "new" logic if needed, skipping for brevity
      const data = await storageService.getChapterById(chapterId);
      if (data) {
        setChapter(data);
        setTitle(data.title);
        setOrder(data.order);
        setRawContent(data.rawContent);
        setEditedContent(data.editedContent);
        setGeneratedPrompt(data.imagePrompt || '');
      }
    };
    load();
  }, [chapterId]);

  const handleAIProcess = async () => {
    if (!rawContent) {
      alert("Vui lòng nhập nội dung Convert thô vào cột trái.");
      return;
    }
    
    setIsProcessing(true);
    setStatusMessage('AI đang biên tập và tạo prompt...');
    
    try {
      // 1. Call Gemini API
      const fullResult = await editNovelText(rawContent);
      
      // 2. Parse Logic: Split Content and Prompts
      const separator = "--- IMAGE PROMPT ---";
      const parts = fullResult.split(separator);
      
      if (parts.length >= 2) {
        setEditedContent(parts[0].trim());
        setGeneratedPrompt(parts[1].trim());
      } else {
        // Fallback if AI didn't follow strict format
        setEditedContent(fullResult);
        setGeneratedPrompt("AI không trả về prompt theo định dạng yêu cầu. Hãy kiểm tra nội dung chính.");
      }
      
      setStatusMessage('Xử lý hoàn tất!');
    } catch (e) {
      console.error(e);
      setStatusMessage('Lỗi: Không thể gọi AI.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCrawl = async () => {
    if (!crawlUrl) {
      alert("Vui lòng nhập URL chương truyện.");
      return;
    }

    setIsCrawling(true);
    setStatusMessage('Đang cào dữ liệu...');

    try {
      const response = await fetch('/api/crawl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: crawlUrl })
      });

      if (!response.ok) {
        const err = await response.json();
        throw new Error(err.detail || "Crawl failed");
      }

      const data = await response.json();
      setRawContent(data.content || "");
      if (data.title) setTitle(data.title);
      setStatusMessage('Cào dữ liệu thành công!');
    } catch (e: any) {
      console.error(e);
      setStatusMessage(`Lỗi: ${e.message}`);
    } finally {
      setIsCrawling(false);
    }
  };

  const handlePublish = async () => {
    if (!chapter) return;
    
    const updated: Chapter = {
      ...chapter,
      title,
      order,
      rawContent,
      editedContent,
      imagePrompt: generatedPrompt,
      status: ChapterStatus.PUBLISHED, // Publish immediately as requested
      updatedAt: Date.now()
    };
    
    await storageService.saveChapter(updated);
    setChapter(updated);
    setStatusMessage('Đã xuất bản lên Supabase (Simulated)!');
    setTimeout(() => setStatusMessage(''), 3000);
  };

  if (!chapter) return <div className="p-8 text-center">Loading Editor...</div>;

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col bg-gray-50">
      {/* --- HEADER TOOLBAR --- */}
      <div className="bg-white border-b border-gray-200 px-6 py-3 flex items-center justify-between shadow-sm z-10">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/admin')} className="text-gray-500 hover:text-gray-800 transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1">
             {/* Chapter Number Input */}
            <div className="flex items-center gap-1 mr-2">
               <span className="text-gray-500 font-medium">Chương</span>
               <input 
                 type="number" 
                 value={order}
                 onChange={(e) => setOrder(parseInt(e.target.value) || 0)}
                 className="w-16 text-center font-bold text-gray-800 border-b border-gray-300 focus:border-brand-600 focus:outline-none bg-transparent p-0"
               />
               <span className="text-gray-400">:</span>
            </div>
            
             {/* Title Input */}
            <input 
              type="text" 
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-lg font-bold text-gray-800 border-none focus:ring-0 placeholder-gray-400 bg-transparent p-0 w-80"
              placeholder="Nhập tên chương truyện..."
            />
            {/* Crawler Input - Compact */}
            <div className="flex items-center gap-2 mt-1">
               <input
                 type="text"
                 value={crawlUrl}
                 onChange={(e) => setCrawlUrl(e.target.value)}
                 className="text-xs text-gray-600 bg-gray-100 border border-gray-300 rounded px-2 py-1 w-64 focus:outline-none focus:border-indigo-500"
                 placeholder="Paste URL to Crawl..."
               />
               <button 
                 onClick={handleCrawl} 
                 disabled={isCrawling}
                 className="text-xs bg-gray-200 hover:bg-gray-300 text-gray-700 px-2 py-1 rounded transition-colors disabled:opacity-50"
               >
                 {isCrawling ? 'Crawling...' : 'Auto-Fill'}
               </button>
            </div>
            
            <div className="text-xs text-gray-500 mt-1">
               Status: <span className={chapter.status === 'PUBLISHED' ? 'text-green-600 font-medium' : 'text-orange-500'}>{chapter.status}</span>
               {statusMessage && <span className="ml-3 text-brand-600 font-medium animate-pulse"> — {statusMessage}</span>}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={handleAIProcess}
            disabled={isProcessing || !rawContent}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:shadow-lg disabled:opacity-50 font-medium transition-all"
          >
            {isProcessing ? <RefreshCw className="animate-spin" size={18}/> : <Sparkles size={18} />}
            AI Process
          </button>
          
          <button 
            onClick={async () => {
              if (!chapter) return;
              const updated = { ...chapter, title, order, rawContent, editedContent, imagePrompt: generatedPrompt, updatedAt: Date.now() };
              await storageService.saveChapter(updated);
              setChapter(updated);
              setStatusMessage('Đã lưu nháp!');
              setTimeout(() => setStatusMessage(''), 3000);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium transition-colors"
          >
            <Save size={18} /> Save Draft
          </button>
          
          <button 
            onClick={handlePublish}
            className="flex items-center gap-2 px-6 py-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 font-medium transition-colors"
          >
            <Send size={18} /> Publish
          </button>
        </div>
      </div>

      {/* --- MAIN SPLIT VIEW --- */}
      <div className="flex-1 flex overflow-hidden p-4 gap-4">
        
        {/* LEFT COLUMN: RAW INPUT */}
        <div className="flex-1 flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="bg-gray-50 px-4 py-2 border-b border-gray-200 flex justify-between items-center">
            <span className="text-xs font-bold text-gray-500 uppercase flex items-center gap-2">
              <BookOpen size={14}/> Nội dung Convert Thô
            </span>
            <span className="text-xs text-gray-400">{rawContent.length} chars</span>
          </div>
          <textarea
            value={rawContent}
            onChange={(e) => setRawContent(e.target.value)}
            className="flex-1 p-5 resize-none focus:outline-none font-mono text-sm leading-relaxed text-gray-700 bg-gray-50/50"
            placeholder="Dán nội dung convert tiếng Trung/Việt thô vào đây..."
          />
        </div>

        {/* RIGHT COLUMN: OUTPUT & PROMPTS */}
        <div className="flex-1 flex flex-col gap-4">
          
          {/* Top Half: Edited Content */}
          <div className="flex-[2] flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
             <div className="bg-brand-50 px-4 py-2 border-b border-brand-100 flex justify-between items-center">
                <span className="text-xs font-bold text-brand-700 uppercase flex items-center gap-2">
                  <Sparkles size={14}/> Nội dung đã biên tập (Tiếng Việt)
                </span>
             </div>
             <textarea
                value={editedContent}
                onChange={(e) => setEditedContent(e.target.value)}
                className="flex-1 p-6 resize-none focus:outline-none font-serif text-lg leading-relaxed text-gray-900"
                placeholder="Kết quả AI biên tập sẽ hiển thị tại đây. Bạn có thể sửa trực tiếp."
              />
          </div>

          {/* Bottom Half: Image Prompts */}
          <div className="flex-1 flex flex-col bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden min-h-[150px]">
             <div className="bg-purple-50 px-4 py-2 border-b border-purple-100 flex justify-between items-center">
                <span className="text-xs font-bold text-purple-700 uppercase flex items-center gap-2">
                  <ImageIcon size={14}/> Gợi ý Prompt Ảnh (Midjourney)
                </span>
             </div>
             <textarea
                value={generatedPrompt}
                onChange={(e) => setGeneratedPrompt(e.target.value)}
                className="flex-1 p-4 resize-none focus:outline-none font-mono text-xs leading-relaxed text-gray-600 bg-purple-50/30"
                placeholder="Prompt tiếng Anh tự động tách ra từ kết quả..."
              />
          </div>

        </div>
      </div>
    </div>
  );
};

export default Editor;