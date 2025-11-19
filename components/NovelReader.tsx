import React, { useState } from 'react';
import { GeneratedNovel, ChapterContent } from '../types';
import { ChevronLeft, ChevronRight, Download, BookOpen, Type, Minus, Plus } from 'lucide-react';

interface NovelReaderProps {
  novel: GeneratedNovel;
  isGenerating: boolean;
  progress: string;
}

const NovelReader: React.FC<NovelReaderProps> = ({ novel, isGenerating, progress }) => {
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0);
  const [fontSize, setFontSize] = useState(18); // Default font size

  const currentChapter: ChapterContent | undefined = novel.chapters[currentChapterIndex];
  const hasPrev = currentChapterIndex > 0;
  const hasNext = currentChapterIndex < novel.chapters.length - 1 || (isGenerating && novel.chapters.length < novel.outline.length);

  const handleDownload = () => {
    const content = `
<!DOCTYPE html>
<html lang="th">
<head>
<meta charset="UTF-8">
<title>${novel.config.title}</title>
<style>
  body { font-family: 'Sarabun', sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; line-height: 1.8; }
  h1 { text-align: center; color: #6b21a8; }
  h2 { border-bottom: 2px solid #f3e8ff; padding-bottom: 10px; margin-top: 40px; color: #4c1d95; }
  p { margin-bottom: 20px; text-indent: 40px; }
  .meta { text-align: center; color: #666; margin-bottom: 40px; }
</style>
</head>
<body>
  <h1>${novel.config.title}</h1>
  <div class="meta">
    <p><strong>แนวเรื่อง:</strong> ${novel.config.genre}</p>
    <p><strong>ตัวละครหลัก:</strong> ${novel.config.characters.map(c => c.name).join(', ')}</p>
  </div>
  <hr />
  ${novel.chapters.map(c => `
    <h2>บทที่ ${c.chapterNumber}: ${c.title}</h2>
    <div>${c.content.replace(/\n/g, '<br/>')}</div>
  `).join('')}
</body>
</html>`;

    const blob = new Blob([content], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${novel.config.title}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="w-full max-w-4xl mx-auto pb-20">
      {/* Toolbar */}
      <div className="sticky top-20 z-40 bg-white/80 backdrop-blur-md rounded-full shadow-lg mb-6 px-6 py-3 flex justify-between items-center border border-purple-100">
         <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-1">
               <Type size={16} className="text-gray-500" />
               <button onClick={() => setFontSize(prev => Math.max(14, prev - 2))} className="p-1 hover:text-purple-600"><Minus size={14} /></button>
               <span className="text-sm font-medium w-6 text-center">{fontSize}</span>
               <button onClick={() => setFontSize(prev => Math.min(32, prev + 2))} className="p-1 hover:text-purple-600"><Plus size={14} /></button>
            </div>
         </div>
         <button 
           onClick={handleDownload}
           className="flex items-center gap-2 text-sm font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 px-4 py-2 rounded-full transition"
         >
           <Download size={16} /> ดาวน์โหลดเก็บไว้อ่าน
         </button>
      </div>

      {/* Header / Cover Area */}
      <div className="bg-white rounded-3xl shadow-xl overflow-hidden mb-8 border border-gray-100">
        <div className="md:flex">
          <div className="md:w-1/3 relative min-h-[400px] bg-gray-100">
            {novel.coverImageBase64 ? (
              <img 
                src={novel.coverImageBase64} 
                alt="Book Cover" 
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 bg-purple-50/50 animate-pulse">
                <div className="w-16 h-16 mb-4 text-purple-200"><BookOpen size={64} /></div>
                <span className="text-sm font-medium text-purple-400">{isGenerating ? 'กำลังวาดปกสวยๆ...' : 'รอสร้างปก'}</span>
              </div>
            )}
          </div>
          <div className="md:w-2/3 p-8 md:p-10 flex flex-col justify-center bg-white relative">
            <div className="absolute top-0 right-0 p-6 opacity-5">
                <BookOpen size={180} className="text-purple-900" />
             </div>

            <div className="flex gap-2 mb-4 flex-wrap">
               <span className="px-3 py-1 bg-pink-100 text-pink-600 rounded-full text-xs font-bold tracking-wide uppercase">
                {novel.config.genre}
              </span>
            </div>

            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 serif-font leading-tight text-transparent bg-clip-text bg-gradient-to-br from-gray-900 to-gray-600">
              {novel.config.title}
            </h1>
            <p className="text-gray-600 mb-8 text-lg leading-relaxed line-clamp-4">
              {novel.config.plotOutline}
            </p>
            
            <div className="mt-auto">
               <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Starring</h3>
               <div className="flex flex-wrap gap-2">
               {novel.config.characters.map((c, i) => (
                 <div key={i} className="flex items-center gap-2 px-4 py-2 bg-purple-50 text-purple-800 rounded-xl text-sm border border-purple-100">
                   <span className="w-2 h-2 rounded-full bg-purple-400"></span>
                   {c.name}
                 </div>
               ))}
               </div>
            </div>
          </div>
        </div>
      </div>

      {/* Reader Area */}
      <div className="bg-white rounded-3xl shadow-[0_10px_40px_-15px_rgba(0,0,0,0.1)] p-8 md:p-16 border border-gray-100 min-h-[600px] relative">
        {isGenerating && novel.chapters.length === 0 ? (
           <div className="absolute inset-0 flex flex-col items-center justify-center z-10 bg-white/80 backdrop-blur-sm rounded-3xl">
              <div className="w-20 h-20 border-4 border-purple-100 border-t-purple-500 rounded-full animate-spin mb-6"></div>
              <p className="text-purple-800 font-bold text-xl animate-pulse">{progress}</p>
              <p className="text-gray-400 mt-2 text-sm">กำลังเรียบเรียงถ้อยคำ...</p>
           </div>
        ) : (
          <>
             {currentChapter ? (
               <article className="max-w-none animate-fade-in">
                  <div className="text-center mb-12 pb-8 border-b border-gray-100">
                    <span className="text-purple-400 text-sm font-bold uppercase tracking-widest">Chapter {currentChapter.chapterNumber}</span>
                    <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mt-3 serif-font">{currentChapter.title}</h2>
                  </div>
                  
                  <div 
                    className="font-serif text-gray-700 leading-loose whitespace-pre-wrap text-justify"
                    style={{ fontSize: `${fontSize}px`, lineHeight: '2' }}
                  >
                    {currentChapter.content}
                  </div>
               </article>
             ) : (
               <div className="flex flex-col items-center justify-center py-20 h-full">
                  <div className="animate-bounce mb-4 text-purple-300"><BookOpen size={48} /></div>
                  <p className="text-gray-400 text-lg font-medium">กำลังเขียนบทนี้อยู่จ้า รอแป๊บน้า...</p>
                  <p className="text-purple-500 text-sm mt-2 animate-pulse">{progress}</p>
               </div>
             )}

             {/* Navigation */}
             <div className="flex justify-between items-center mt-16 pt-8 border-t border-gray-100">
               <button
                 onClick={() => setCurrentChapterIndex(prev => prev - 1)}
                 disabled={!hasPrev}
                 className={`flex items-center gap-2 px-6 py-3 rounded-full font-semibold transition-all ${
                   hasPrev 
                   ? 'text-gray-600 hover:bg-gray-100 hover:-translate-x-1' 
                   : 'text-gray-300 cursor-not-allowed'
                 }`}
               >
                 <ChevronLeft size={20} /> ตอนก่อนหน้า
               </button>
               
               <div className="text-gray-400 text-sm font-medium bg-gray-50 px-4 py-2 rounded-full">
                  {currentChapterIndex + 1} / {novel.outline.length}
               </div>

               <button
                  onClick={() => setCurrentChapterIndex(prev => prev + 1)}
                  disabled={!hasNext && !currentChapter} // Allow clicking next if generating next chapter
                  className={`flex items-center gap-2 px-8 py-3 rounded-full font-semibold transition-all shadow-md hover:shadow-lg ${
                    (hasNext || (isGenerating && currentChapterIndex < novel.chapters.length))
                    ? 'bg-gray-900 text-white hover:bg-black hover:translate-x-1' 
                    : 'text-gray-300 bg-gray-100 cursor-not-allowed shadow-none'
                  }`}
               >
                 {isGenerating && currentChapterIndex === novel.chapters.length - 1 ? 'กำลังแต่งตอนต่อไป...' : 'ตอนต่อไป'} <ChevronRight size={20} />
               </button>
             </div>
          </>
        )}
      </div>
    </div>
  );
};

export default NovelReader;