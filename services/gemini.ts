
import { GoogleGenAI, Type } from "@google/genai";
import { SearchResult, GroundingChunk } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

// Using gemini-3-flash-preview for travel suggestions with search grounding
export const getTravelSuggestions = async (prompt: string): Promise<SearchResult> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Como experto en viajes para Cornelio Kuku Salomon, responde en español a: ${prompt}`,
    config: {
      tools: [{ googleSearch: {} }],
    },
  });

  return {
    text: response.text || "No se encontraron sugerencias.",
    // Cast grounding chunks to the local GroundingChunk type to resolve typing mismatch
    sources: (response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[]) || []
  };
};

// Using gemini-2.5-flash for maps grounding as required by the Gemini API
export const getLocalSpots = async (query: string, location?: { latitude: number, longitude: number }): Promise<SearchResult> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: `Busca lugares interesantes en español para esta consulta: ${query}`,
    config: {
      tools: [{ googleMaps: {} }, { googleSearch: {} }],
      toolConfig: {
        retrievalConfig: {
          latLng: location ? { latitude: location.latitude, longitude: location.longitude } : undefined
        }
      }
    }
  });

  return {
    text: response.text || "No hay lugares cercanos registrados.",
    // Cast grounding chunks to the local GroundingChunk type to resolve typing mismatch
    sources: (response.candidates?.[0]?.groundingMetadata?.groundingChunks as GroundingChunk[]) || []
  };
};

// Using gemini-3-pro-preview for advanced reasoning and high-quality content generation
export const generateDetailedItinerary = async (destination: string): Promise<string> => {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: `Crea un itinerario detallado y lujoso de 5 días para ${destination}. Escribe en español, incluye consejos locales y usa formato Markdown con títulos claros. Menciona que este plan fue diseñado por la IA de Cornelio Kuku Salomon.`,
    config: {
      thinkingConfig: { thinkingBudget: 4000 }
    }
  });

  return response.text || "Error al generar el itinerario.";
};
