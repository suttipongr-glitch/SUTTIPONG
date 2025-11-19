export interface Character {
  name: string;
  role: 'Seme' | 'Uke' | 'Support';
  description: string;
}

export interface NovelConfig {
  title: string;
  genre: string;
  theme: string;
  plotOutline: string;
  characters: Character[];
}

export interface ChapterOutline {
  chapterNumber: number;
  title: string;
  summary: string;
}

export interface ChapterContent {
  chapterNumber: number;
  title: string;
  content: string;
}

export interface GeneratedNovel {
  config: NovelConfig;
  coverImageBase64: string | null;
  outline: ChapterOutline[];
  chapters: ChapterContent[];
}

export enum AppState {
  INPUT = 'INPUT',
  GENERATING_OUTLINE = 'GENERATING_OUTLINE',
  REVIEW_OUTLINE = 'REVIEW_OUTLINE',
  GENERATING_CONTENT = 'GENERATING_CONTENT',
  READING = 'READING',
  ERROR = 'ERROR'
}