import React from 'react';
import { ChapterOutline } from '../types';
import { PenTool, ArrowRight, Edit3 } from 'lucide-react';

interface OutlineReviewProps {
  outline: ChapterOutline[];
  onOutlineChange: (index: number, field: keyof ChapterOutline, value: string) => void;
  onConfirm: () => void;
  onCancel: () => void;
  isProcessing: boolean;
}

const OutlineReview: React.FC<OutlineReviewProps> = ({ outline, onOutlineChange, onConfirm, onCancel, isProcessing }) => {
  return (
    <div className="w-full max-w-4xl mx-auto bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl p-8 border border-purple-100">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-purple-900 flex items-center justify-center gap-2">
          <PenTool className="w-6 h-6 text-purple-600" />
          โครงเรื่องที่ AI แนะนำ
        </h2>
        <p className="text-gray-600 mt-2">
          คุณสามารถแก้ไขหัวข้อและเรื่องย่อของแต่ละตอนได้ตามต้องการก่อนเริ่มเขียนจริง
        </p>
      </div>

      <div className="space-y-6 mb-8 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
        {outline.map((chapter, index) => (
          <div key={chapter.chapterNumber} className="bg-white p-6 rounded-2xl border-2 border-purple-50 shadow-sm hover:border-purple-200 transition-colors group">
            <div className="flex items-center gap-3 mb-3">
              <span className="bg-purple-100 text-purple-700 font-bold px-3 py-1 rounded-full text-sm whitespace-nowrap">
                บทที่ {chapter.chapterNumber}
              </span>
              <input
                type="text"
                value={chapter.title}
                onChange={(e) => onOutlineChange(index, 'title', e.target.value)}
                className="flex-1 font-bold text-purple-900 text-lg bg-transparent border-b border-transparent hover:border-purple-300 focus:border-purple-500 focus:outline-none px-1 transition-colors"
                placeholder="ชื่อตอน..."
              />
              <Edit3 size={16} className="text-gray-300 group-hover:text-purple-300" />
            </div>
            
            <div className="relative">
              <textarea
                value={chapter.summary}
                onChange={(e) => onOutlineChange(index, 'summary', e.target.value)}
                className="w-full text-gray-600 text-sm leading-relaxed bg-gray-50 p-3 rounded-xl border border-transparent focus:bg-white focus:border-purple-200 focus:ring-2 focus:ring-purple-100 focus:outline-none resize-none transition-all"
                rows={4}
                placeholder="เรื่องย่อของตอนนี้..."
              />
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col md:flex-row gap-4 pt-4 border-t border-gray-100">
        <button
          onClick={onCancel}
          disabled={isProcessing}
          className="px-6 py-3 rounded-xl border-2 border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 hover:text-gray-800 transition"
        >
          ย้อนกลับไปแก้ไขข้อมูลหลัก
        </button>
        <button
          onClick={onConfirm}
          disabled={isProcessing}
          className="flex-1 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold shadow-lg hover:shadow-purple-200 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isProcessing ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
              กำลังร่ายมนตร์...
            </>
          ) : (
            <>
              ยืนยันโครงเรื่องและเริ่มแต่ง <ArrowRight size={20} />
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default OutlineReview;