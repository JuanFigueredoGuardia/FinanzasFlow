import { GoogleGenAI, Type } from "@google/genai";
import { AIExpenseExtraction, Category } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const categories: Category[] = [
  'Comida', 'Transporte', 'Compras', 'Entretenimiento', 'Salud & Gym', 'Software', 'Servicios', 'Recargas', 'Vivienda', 'Sueldo', 'Inversión', 'Otros'
];

export async function extractExpenseInfo(text: string): Promise<AIExpenseExtraction | null> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Extrae la información financiera del siguiente texto: "${text}".
                 Identifica si es un ingreso (income) o un egreso/gasto (expense).
                 Si no parece una transacción, devuelve un objeto vacío.
                 Las categorías permitidas son: ${categories.join(', ')}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING, description: "Nombre o descripción breve" },
            amount: { type: Type.NUMBER, description: "Monto" },
            category: { type: Type.STRING, enum: categories, description: "Categoría más adecuada" },
            type: { type: Type.STRING, enum: ['income', 'expense'], description: "Si es ingreso o gasto" },
            isRecurring: { type: Type.BOOLEAN, description: "¿Es recurrente o suscripción?" }
          },
          required: ["name", "amount", "category", "type", "isRecurring"]
        }
      }
    });

    if (!response.text) return null;
    return JSON.parse(response.text.trim()) as AIExpenseExtraction;
  } catch (error) {
    console.error("Gemini Extraction Error:", error);
    return null;
  }
}
