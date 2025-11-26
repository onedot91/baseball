import { GoogleGenAI, Type, Schema } from "@google/genai";

const apiKey = process.env.API_KEY || '';
const ai = new GoogleGenAI({ apiKey });

const wordSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    word: {
      type: Type.STRING,
      description: "The target Korean word.",
    },
    hint: {
      type: Type.STRING,
      description: "A simple hint for the word (e.g., 'It is a red fruit').",
    },
  },
  required: ["word", "hint"],
};

export const generateTargetWord = async (length: number): Promise<{ word: string; hint: string }> => {
  try {
    const model = 'gemini-2.5-flash';
    // Updated prompt for easier, elementary level words
    const prompt = `
      Generate a random, easy Korean noun suitable for elementary school students (Grades 1-6).
      The word MUST have exactly ${length} syllables.
      The word MUST be a common noun (e.g., animals, food, everyday objects, nature).
      Do NOT use abstract concepts, compound words, or difficult vocabulary.
      Examples of good words: 사과, 학교, 하늘, 호랑이, 지우개, 피아노.
      Ensure the word consists only of Hangul syllables.
    `;

    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: wordSchema,
        temperature: 0.95, // High temp for variety
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    const data = JSON.parse(text);
    
    // Basic validation
    if (data.word.length !== length) {
      console.warn(`Generated word length mismatch. Expected ${length}, got ${data.word.length}`);
    }

    return data;
  } catch (error) {
    console.error("Error generating word:", error);
    // Fallback words
    const fallbacks: Record<number, {word: string, hint: string}>[] = [
        {}, // 0
        {}, // 1
        { 2: { word: "구름", hint: "하늘에 떠 있어요." } },
        { 3: { word: "무지개", hint: "비가 온 뒤에 생겨요." } },
        { 4: { word: "동그라미", hint: "모난 곳이 없어요." } }
    ];
    const fb = fallbacks[length] || fallbacks[3];
    // @ts-ignore
    return Object.values(fb)[0] || { word: "바나나", hint: "노란색 과일이에요." };
  }
};