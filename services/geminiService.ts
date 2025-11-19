import { GoogleGenAI, Type } from "@google/genai";
import { NovelConfig, ChapterOutline } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

// Helper to generate system instructions based on characters
const getSystemInstruction = (config: NovelConfig) => {
  const charDesc = config.characters.map(c => `${c.name} (${c.role}): ${c.description}`).join('\n');
  return `You are a best-selling BL (Boys' Love) novel author known for "Fin" (satisfying, romantic, butterfly-inducing) stories.
  Your writing style is ${config.theme}.
  Language: Thai (Write exclusively in Thai language).
  
  Characters:
  ${charDesc}
  
  Focus on emotional connection, chemistry, and romantic tension.
  Avoid explicit sexual acts that violate safety policies, but imply intimacy and deep romance (sweet, fluff, or angst depending on plot).`;
};

export const generateOutline = async (config: NovelConfig): Promise<ChapterOutline[]> => {
  const ai = getClient();
  const prompt = `
    Create a novel outline for a BL story titled "${config.title}".
    Genre: ${config.genre}.
    Plot Idea: ${config.plotOutline}
    
    Please generate exactly 5 chapters.
    Return a JSON array of objects with properties: chapterNumber (integer), title (string), summary (string).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        systemInstruction: getSystemInstruction(config),
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              chapterNumber: { type: Type.INTEGER },
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
            },
            required: ["chapterNumber", "title", "summary"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    return JSON.parse(text) as ChapterOutline[];
  } catch (error) {
    console.error("Error generating outline:", error);
    throw error;
  }
};

export const generateChapterText = async (
  config: NovelConfig, 
  chapterOutline: ChapterOutline, 
  previousChapterSummary: string | null
): Promise<string> => {
  const ai = getClient();
  
  const prompt = `
    Write the full content for Chapter ${chapterOutline.chapterNumber}: "${chapterOutline.title}".
    
    Chapter Summary: ${chapterOutline.summary}
    ${previousChapterSummary ? `Previous Context: ${previousChapterSummary}` : ''}
    
    Requirements:
    - Write in Thai.
    - Length: Approximately 800-1200 words.
    - Use descriptive language, dialogue, and internal monologues.
    - Make the readers feel "Fin" (excited/romantic).
    - Ensure the characters act according to their roles (${config.characters.map(c => c.name).join(', ')}).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview", // Using Pro for better creative writing
      contents: prompt,
      config: {
        systemInstruction: getSystemInstruction(config),
        thinkingConfig: { thinkingBudget: 2048 } // Allow some thinking for creativity
      },
    });
    
    return response.text || "Failed to generate content.";
  } catch (error) {
    console.error("Error generating chapter:", error);
    return "เกิดข้อผิดพลาดในการแต่งตอนนี้...";
  }
};

export const generateCoverImage = async (config: NovelConfig): Promise<string | null> => {
  const ai = getClient();
  
  const mainChars = config.characters.filter(c => c.role !== 'Support');
  const description = mainChars.map(c => `${c.name} (Anime boy, handsome, ${c.description})`).join(' and ');
  
  const prompt = `
    Anime style book cover for a Boys Love novel.
    Title: ${config.title} (Do not include text).
    Characters: ${description}.
    Setting/Vibe: ${config.theme}, ${config.genre}, romantic, soft lighting, high quality, detailed masterpiece, makoto shinkai style, pastel colors.
    Composition: Close up or waist up, intimate but safe for work.
  `;

  try {
    // Use Imagen 3 (High Quality)
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 1,
        aspectRatio: '3:4', // Standard book cover ratio
        outputMimeType: 'image/jpeg',
      },
    });

    const base64ImageBytes = response.generatedImages?.[0]?.image?.imageBytes;
    if (base64ImageBytes) {
      return `data:image/jpeg;base64,${base64ImageBytes}`;
    }
    return null;
  } catch (error) {
    console.error("Error generating image:", error);
    return null;
  }
};