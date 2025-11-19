import React, { useState } from 'react';
import { NovelConfig, Character } from '../types';
import { Plus, Trash2, BookHeart, Sparkles } from 'lucide-react';

interface InputFormProps {
  onSubmit: (config: NovelConfig) => void;
  isLoading: boolean;
}

const InputForm: React.FC<InputFormProps> = ({ onSubmit, isLoading }) => {
  const [title, setTitle] = useState('รักวุ่นๆ ของคุณประธานนักเรียน');
  const [genre, setGenre] = useState('School Life, Romantic Comedy');
  const [theme, setTheme] = useState('สดใส, อบอุ่นหัวใจ, ฟินจิกหมอน');
  const [plotOutline, setPlotOutline] = useState('นายเอกเป็นเด็กกิจกรรมจอมป่วน ต้องมาของบจากพระเอกที่เป็นประธานนักเรียนสุดเฮี้ยบ แต่ไปๆมาๆ ดันตกหลุมรักกันซะงั้น');
  const [characters, setCharacters] = useState<Character[]>([
    { name: 'ธันวา', role: 'Seme', description: 'ประธานนักเรียน หล่อ นิ่ง ใส่แว่น เย็นชาแต่คลั่งรัก' },
    { name: 'มีน', role: 'Uke', description: 'รองประธานชมรมดนตรี น่ารัก สดใส ขี้อ้อน ดื้อเงียบ' }
  ]);

  const handleAddCharacter = () => {
    setCharacters([...characters, { name: '', role: 'Support', description: '' }]);
  };

  const handleRemoveCharacter = (index: number) => {
    setCharacters(characters.filter((_, i) => i !== index));
  };

  const handleCharacterChange = (index: number, field: keyof Character, value: string) => {
    const newChars = [...characters];
    newChars[index] = { ...newChars[index], [field]: value };
    setCharacters(newChars);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ title, genre, theme, plotOutline, characters });
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl p-8 border border-purple-100">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-purple-900 flex items-center justify-center gap-3">
          <BookHeart className="w-8 h-8 text-pink-500" />
          สร้างพล็อตนิยายวาย
        </h2>
        <p className="text-gray-500 mt-2">กรอกข้อมูลเพื่อให้ AI ช่วยสานต่อจินตนาการของคุณ</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">ชื่อเรื่อง</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-purple-200 focus:ring-2 focus:ring-pink-400 focus:outline-none transition"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">แนวเรื่อง (Genre)</label>
            <input
              type="text"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-purple-200 focus:ring-2 focus:ring-pink-400 focus:outline-none transition"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">ธีม / Mood & Tone</label>
          <input
            type="text"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
            placeholder="เช่น ดราม่าหน่วงๆ, พีเรียดไทย, โอเมก้าเวิร์ส"
            className="w-full px-4 py-2 rounded-xl border border-purple-200 focus:ring-2 focus:ring-pink-400 focus:outline-none transition"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">โครงเรื่องย่อ (Plot Outline)</label>
          <textarea
            value={plotOutline}
            onChange={(e) => setPlotOutline(e.target.value)}
            rows={4}
            className="w-full px-4 py-2 rounded-xl border border-purple-200 focus:ring-2 focus:ring-pink-400 focus:outline-none transition resize-none"
            placeholder="เล่าเรื่องย่อๆ ที่อยากให้เกิดขึ้น..."
            required
          />
        </div>

        {/* Characters */}
        <div>
          <div className="flex justify-between items-center mb-3">
            <label className="block text-sm font-medium text-gray-700">ตัวละครหลัก</label>
            <button
              type="button"
              onClick={handleAddCharacter}
              className="text-xs flex items-center gap-1 text-purple-600 hover:text-purple-800 font-semibold"
            >
              <Plus size={14} /> เพิ่มตัวละคร
            </button>
          </div>
          
          <div className="space-y-3">
            {characters.map((char, index) => (
              <div key={index} className="flex flex-col md:flex-row gap-3 bg-purple-50 p-4 rounded-xl">
                <div className="flex-1">
                  <input
                    type="text"
                    placeholder="ชื่อตัวละคร"
                    value={char.name}
                    onChange={(e) => handleCharacterChange(index, 'name', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border-none focus:ring-1 focus:ring-purple-300 text-sm"
                    required
                  />
                </div>
                <div className="w-full md:w-32">
                  <select
                    value={char.role}
                    onChange={(e) => handleCharacterChange(index, 'role', e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg border-none focus:ring-1 focus:ring-purple-300 text-sm bg-white"
                  >
                    <option value="Seme">พระเอก (Seme)</option>
                    <option value="Uke">นายเอก (Uke)</option>
                    <option value="Support">ตัวประกอบ</option>
                  </select>
                </div>
                <div className="flex-[2]">
                   <input
                    type="text"
                    placeholder="ลักษณะนิสัย / รูปร่างหน้าตา"
                    value={char.description}
                    onChange={(e) => handleCharacterChange(index, 'description', e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border-none focus:ring-1 focus:ring-purple-300 text-sm"
                    required
                  />
                </div>
                {characters.length > 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveCharacter(index)}
                    className="text-red-400 hover:text-red-600 p-2"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className={`w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg flex items-center justify-center gap-2 transition-all transform hover:scale-[1.02] ${
            isLoading 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700'
          }`}
        >
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              กำลังประมวลผลจินตนาการ...
            </>
          ) : (
            <>
              <Sparkles className="w-5 h-5" />
              เริ่มแต่งนิยาย
            </>
          )}
        </button>
      </form>
    </div>
  );
};

export default InputForm;