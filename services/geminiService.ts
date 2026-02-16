
import { GoogleGenAI } from "@google/genai";

export const getMotivation = async (totalCount: number): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Give me a short, powerful, and unique motivational quote for someone who has done ${totalCount} pushups in total. Keep it under 15 words. Be a supportive coach.`,
    });
    return response.text || "Push harder than yesterday if you want a different tomorrow.";
  } catch (error) {
    console.error("Gemini Motivation Error:", error);
    return "The only bad workout is the one that didn't happen.";
  }
};
