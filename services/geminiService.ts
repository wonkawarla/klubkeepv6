import { GoogleGenAI } from "@google/genai";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API_KEY not found in environment variables. Mocking or failing.");
  }
  return new GoogleGenAI({ apiKey: apiKey || 'dummy-key' });
};

export const draftBroadcastMessage = async (
  topic: string,
  tone: 'Professional' | 'Urgent' | 'Friendly',
  details: string
): Promise<string> => {
  try {
    const ai = getClient();
    
    const prompt = `
      You are an assistant for a sports club coach. 
      Draft a broadcast message to parents/players.
      Topic: ${topic}
      Tone: ${tone}
      Details: ${details}
      
      Keep it concise, clear, and ready to send. Do not include placeholders like [Name].
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Could not generate message. Please try again.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Error connecting to AI Assistant. Please check your network or API Key.";
  }
};

export const categorizeExpense = async (description: string): Promise<string> => {
   try {
    const ai = getClient();
    
    const prompt = `
      Categorize the following sports club expense description into one of these categories: 
      [Equipment, Travel, Refreshments, Facility Hire, Medical, Other].
      Return ONLY the category name.
      
      Description: ${description}
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text?.trim() || "Other";
  } catch (error) {
    return "Other";
  }
}