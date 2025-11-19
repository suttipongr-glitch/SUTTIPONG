import React, { useState } from 'react';
import { AppState, NovelConfig, GeneratedNovel, ChapterOutline } from './types';
import InputForm from './components/InputForm';
import OutlineReview from './components/OutlineReview';
import NovelReader from './components/NovelReader';
import { generateOutline, generateChapterText, generateCoverImage } from './services/geminiService';
import { Heart } from 'lucide-react';

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.INPUT);
  const [novelConfig, setNovelConfig] = useState<NovelConfig | null>(null);
  const [generatedNovel, setGeneratedNovel] = useState<GeneratedNovel>({
    config: {} as NovelConfig,
    coverImageBase64: null,
    outline: [],
    chapters: []
  });
  const [loadingMessage, setLoadingMessage] = useState('');

  const handleFormSubmit = async (config: NovelConfig) => {
    setNovelConfig(config);
    setAppState(AppState.GENERATING_OUTLINE);
    setLoadingMessage('AI กำลังวางโครงเรื่องสุดฟิน...');

    try {
      const outline = await generateOutline(config);
      setGeneratedNovel(prev => ({ ...prev, config, outline, chapters: [] })); // Reset chapters on new outline
      setAppState(AppState.REVIEW_OUTLINE);
    } catch (error) {
      console.error(error);
      alert("เกิดข้อผิดพลาดในการสร้างโครงเรื่อง กรุณาลองใหม่อีกครั้ง");
      setAppState(AppState.INPUT);
    }
  };

  const handleOutlineChange = (index: number, field: keyof ChapterOutline, value: string) => {
    const newOutline = [...generatedNovel.outline];
    newOutline[index] = { ...newOutline[index], [field]: value };
    setGeneratedNovel(prev => ({ ...prev, outline: newOutline }));
  };

  const handleStartWriting = async () => {
    if (!novelConfig || generatedNovel.outline.length === 0) return;
    
    setAppState(AppState.GENERATING_CONTENT);
    setLoadingMessage('เตรียมอุปกรณ์วาดปกและปากกา...');
    
    // 1. Start generating cover image (async)
    generateCoverImage(novelConfig).then(img => {
      setGeneratedNovel(prev => ({ ...prev, coverImageBase64: img }));
    });

    try {
      let previousContext = "";
      setAppState(AppState.READING); // Switch to reading mode immediately

      for (let i = 0; i < generatedNovel.outline.length; i++) {
        const outline = generatedNovel.outline[i];
        setLoadingMessage(`กำลังเขียนบทที่ ${outline.chapterNumber}: ${outline.title}...`);
        
        const text = await generateChapterText(novelConfig, outline, previousContext);
        
        setGeneratedNovel(prev => ({
          ...prev,
          chapters: [...prev.chapters, {
            chapterNumber: outline.chapterNumber,
            title: outline.title,
            content: text
          }]
        }));

        previousContext = `Chapter ${outline.chapterNumber} Summary: ${outline.summary}. Content excerpt: ${text.substring(0, 300)}...`;
      }
      setLoadingMessage('เขียนจบบริบูรณ์!');

    } catch (error) {
      console.error("Error generating chapters", error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-purple-100 text-gray-800 font-sans selection:bg-pink-200 selection:text-pink-900">
      {/* Navbar */}
      <nav className="w-full py-3 px-4 md:px-8 flex items-center justify-between bg-white/90 backdrop-blur-xl fixed top-0 z-50 border-b border-pink-100 shadow-[0_4px_20px_-10px_rgba(236,72,153,0.15)] transition-all duration-300">
        <div 
          className="flex items-center gap-3 cursor-pointer group select-none" 
          onClick={() => window.location.reload()}
        >
          <div className="relative">
             <div className="absolute inset-0 bg-pink-400 blur-xl opacity-0 group-hover:opacity-40 transition-opacity duration-500 rounded-full"></div>
             <Heart className="w-9 h-9 md:w-11 md:h-11 text-pink-500 fill-pink-500 drop-shadow-md transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 cubic-bezier(0.34, 1.56, 0.64, 1)" />
          </div>
          
          <div className="flex flex-col">
            <h1 className="text-3xl md:text-4xl font-black serif-font tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-purple-700 via-pink-500 to-rose-500 drop-shadow-sm leading-none group-hover:to-pink-600 transition-all duration-300">
              FinFic
            </h1>
            <span className="text-[0.65rem] md:text-[0.7rem] font-bold text-purple-400 tracking-[0.25em] uppercase translate-y-[-2px] group-hover:text-pink-500 transition-colors">
              AI Novel Generator
            </span>
          </div>
        </div>

        {appState === AppState.READING && (
           <button 
            onClick={() => setAppState(AppState.INPUT)} 
            className="text-sm font-bold text-purple-700 bg-purple-50 border border-purple-100 px-5 py-2.5 rounded-full hover:bg-purple-600 hover:text-white hover:shadow-lg hover:border-transparent transition-all duration-300 ease-out transform hover:-translate-y-0.5 active:scale-95 flex items-center gap-2"
           >
             <span className="text-lg leading-none font-light">+</span> สร้างเรื่องใหม่
           </button>
        )}
      </nav>

      {/* Main Content */}
      <main className="pt-28 pb-12 px-4 md:px-8 container mx-auto">
        {appState === AppState.INPUT && (
          <div className="animate-fade-in-up">
            <InputForm onSubmit={handleFormSubmit} isLoading={false} />
          </div>
        )}

        {appState === AppState.GENERATING_OUTLINE && (
          <div className="flex flex-col items-center justify-center h-[60vh] animate-fade-in">
            <div className="relative w-24 h-24">
              <div className="absolute inset-0 border-4 border-purple-200 rounded-full animate-ping"></div>
              <div className="absolute inset-0 border-4 border-t-pink-500 border-purple-200 rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                 <Heart className="w-8 h-8 text-pink-400 fill-pink-100" />
              </div>
            </div>
            <h3 className="mt-8 text-xl font-bold text-purple-800">{loadingMessage}</h3>
            <p className="text-gray-500 mt-2">AI กำลังใช้จินตนาการอย่างหนัก...</p>
          </div>
        )}

        {appState === AppState.REVIEW_OUTLINE && (
          <div className="animate-fade-in-up">
             <OutlineReview 
                outline={generatedNovel.outline} 
                onOutlineChange={handleOutlineChange}
                onConfirm={handleStartWriting}
                onCancel={() => setAppState(AppState.INPUT)}
                isProcessing={false}
             />
          </div>
        )}
        
        {appState === AppState.GENERATING_CONTENT && (
             <div className="flex flex-col items-center justify-center h-[60vh]">
                <div className="relative w-20 h-20 mb-6">
                   <Heart className="w-full h-full text-pink-400 animate-pulse" />
                </div>
                <h3 className="text-xl font-bold text-gray-800">{loadingMessage}</h3>
                <p className="text-gray-500 mt-2">เตรียมทิชชู่ให้พร้อม...</p>
             </div>
        )}

        {appState === AppState.READING && (
          <div className="animate-fade-in">
             <NovelReader 
                novel={generatedNovel} 
                isGenerating={generatedNovel.chapters.length < generatedNovel.outline.length}
                progress={loadingMessage}
             />
          </div>
        )}
      </main>
      
      {/* Background decoration */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute top-0 right-1/4 w-96 h-96 bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-1/3 w-96 h-96 bg-yellow-100 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000"></div>
      </div>
    </div>
  );
};

export default App;