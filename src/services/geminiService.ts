import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface PlacementSuggestion {
  x: number; // 0 to 100 percentage
  y: number; // 0 to 100 percentage
  scale: number; // 0.1 to 1.0
  reasoning: string;
}

export async function getBestPlacement(
  apparelType: string,
  base64Image?: string
): Promise<PlacementSuggestion> {
  const prompt = `Actúa como un diseñador gráfico experto en moda urbana. 
  Un cliente quiere estampar una imagen en un(a) ${apparelType}.
  
  Tu tarea es sugerir la posición ideal (coordenadas X, Y en porcentaje desde arriba-izquierda) y la escala ideal del estampado.
  
  Reglas de diseño:
  - Para Camisas: El pecho central o el bolsillo superior izquierdo son clásicos.
  - Para Suéters: El centro del pecho es ideal, o la espalda alta.
  - Para Gorras: El frente central es lo más común, o un lateral pequeño.
  
  Si se proporciona una imagen, analízala brevemente para decidir si se ve mejor grande en el centro o pequeña en un lateral.
  
  Retorna un objeto JSON con:
  - x: número (0-100)
  - y: número (0-100)
  - scale: número (0.1 a 1.0)
  - reasoning: breve explicación en español del porqué de esta posición.`;

  const contents: any[] = [{ text: prompt }];
  
  if (base64Image) {
    contents.push({
      inlineData: {
        mimeType: "image/png",
        data: base64Image.split(",")[1] || base64Image,
      },
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: { parts: contents },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            x: { type: Type.NUMBER },
            y: { type: Type.NUMBER },
            scale: { type: Type.NUMBER },
            reasoning: { type: Type.STRING },
          },
          required: ["x", "y", "scale", "reasoning"],
        },
      },
    });

    const result = JSON.parse(response.text || "{}");
    return {
      x: result.x ?? 50,
      y: result.y ?? 40,
      scale: result.scale ?? 0.3,
      reasoning: result.reasoning ?? "Posición estándar centrada.",
    };
  } catch (error) {
    console.error("AI Placement error:", error);
    return {
      x: 50,
      y: 40,
      scale: 0.3,
      reasoning: "Error al consultar la IA, usando posición por defecto.",
    };
  }
}
