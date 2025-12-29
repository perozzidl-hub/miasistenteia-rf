
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Message, GroundingSource } from "../types";

const MODEL_NAME = 'gemini-3-flash-preview';

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async analyze(prompt: string, history: Message[]): Promise<{ text: string; sources: GroundingSource[] }> {
    const chat = this.ai.models.generateContent({
      model: MODEL_NAME,
      contents: [
        ...history.map(m => ({
          role: m.role === 'user' ? 'user' : 'model',
          parts: [{ text: m.content }]
        })),
        { role: 'user', parts: [{ text: prompt }] }
      ],
      config: {
        systemInstruction: `Eres un Research Financiero Experto. Tu objetivo es asesorar en la toma de decisiones de activos bursátiles.
        Especialidades: Estadística avanzada, datos fundamentales (Earnings, P/E, Cash Flow, ROE), e indicadores técnicos de largo plazo (SMA 200, Golden Cross, RSI semanal).
        Tono: Cálido, profesional, empático y MUY conciso.
        Formato: Usa Markdown para mayor legibilidad (negritas, listas, tablas si es necesario).
        Importante: Si hablas de precios actuales o noticias recientes, utiliza la herramienta de búsqueda para ser preciso.`,
        tools: [{ googleSearch: {} }]
      }
    });

    const response = await chat;
    const text = response.text || "Lo siento, no pude procesar esa solicitud.";
    
    const sources: GroundingSource[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({
            title: chunk.web.title,
            uri: chunk.web.uri
          });
        }
      });
    }

    // De-duplicate sources
    const uniqueSources = Array.from(new Map(sources.map(s => [s.uri, s])).values());

    return { text, sources: uniqueSources };
  }
}
