
import { GoogleGenAI, Type } from "@google/genai";

export const generateCampaignIdeas = async (brandName: string, niche: string) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate 3 innovative influencer campaign ideas for a brand named ${brandName} in the ${niche} sector focused on the African market.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              keyCreators: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["title", "description"]
          }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("AI campaign generation failed:", error);
    return [];
  }
};

export const suggestCreators = async (query: string, liveCreators: any[]) => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    // If no real creators exist in the database yet, we can't search them
    if (!liveCreators || liveCreators.length === 0) {
      return [];
    }

    const influencersContext = JSON.stringify(liveCreators);
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `You are the "Content Africa AI" - an intelligent creator discovery assistant. 
      Your goal is to meticulously scan the REAL database of African talent provided below and select the perfect matches for the user's specific request.
      
      REAL TALENT POOL:
      ${influencersContext}
      
      SEARCH QUERY: "${query}"
      
      RULES:
      1. Only suggest influencers from the provided REAL TALENT POOL.
      2. Provide a professional scout's reasoning in the "whyFit" field.
      3. Focus on localization, niche expertise, and reach metrics.
      
      Return the results in the requested JSON format.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING, description: "The UUID/ID of the creator" },
              name: { type: Type.STRING },
              location: { type: Type.STRING },
              whyFit: { type: Type.STRING, description: "Professional reasoning for why this creator is a great match." }
            },
            required: ["id", "name", "location", "whyFit"]
          }
        }
      }
    });
    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Creator search AI failed:", error);
    return [];
  }
};
