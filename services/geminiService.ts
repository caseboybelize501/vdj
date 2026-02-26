
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getMixSuggestion = async (currentMood: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are a professional VDJ assistant. The current mix mood is: ${currentMood}. 
      Suggest 3 creative transitions or sound effects to use right now. 
      Keep it brief and punchy, like a professional gear display.`,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini suggestion failed:", error);
    return "Ready to mix. Use the crossfader for seamless transitions.";
  }
};
