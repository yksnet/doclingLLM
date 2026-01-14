
import { GoogleGenAI, Type } from "@google/genai";
import { DrawingSegment, ProcessingResult } from "../types";

export async function processBlueprint(base64Image: string): Promise<ProcessingResult> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const model = "gemini-3-pro-preview";
  
  const doclingDecompositionPrompt = `
    Вы действуете как высокоточный движок декомпозиции чертежей.
    Ваша задача — сегментировать этот инженерный чертеж формата A4.
    
    1. ИДЕНТИФИКАЦИЯ: Найдите все размеры, текстовые примечания, графику детали, выноски и элементы рамки.
    2. КАТЕГОРИИ: 'dimension', 'text', 'graphic', 'callout', 'frame'.
    3. КООРДИНАТЫ: Укажите bounding boxes [x, y, width, height] в процентах.
    
    Верните результат строго в формате JSON.
  `;

  const response = await ai.models.generateContent({
    model: model,
    contents: {
      parts: [
        { inlineData: { mimeType: "image/jpeg", data: base64Image } },
        { text: doclingDecompositionPrompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          segments: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                type: { type: Type.STRING },
                content: { type: Type.STRING },
                bbox: { type: Type.ARRAY, items: { type: Type.NUMBER } }
              },
              required: ["id", "type", "content", "bbox"]
            }
          },
          summary: { type: Type.STRING }
        },
        required: ["segments", "summary"]
      }
    }
  });

  const analysis = JSON.parse(response.text || "{}");

  const vectorizationPrompt = `
    Создайте высокоточный многослойный SVG файл (A4, 210x297mm).
    
    ГЛАВНОЕ ТРЕБОВАНИЕ К ГРАФИКЕ:
    Для слоя 'layer-graphic' выполните максимально точную векторную отрисовку контуров детали.
    
    ШРИФТЫ И ЦВЕТА:
    - Используйте font-family="Times New Roman", serif для всех текстовых элементов.
    - Все линии и текст должны быть ЧЕРНЫМИ (#000000) или темно-серыми.
    
    СТРУКТУРА СЛОЕВ (используйте <g id="...">):
    1. <g id="layer-graphic">: Точная трассировка контуров детали. Цвет: #000000, stroke-width: 0.4.
    2. <g id="layer-dimension">: Размерные линии и значения. Цвет: #000000, stroke-width: 0.25.
    3. <g id="layer-text">: Все текстовые блоки. Цвет: #000000, font-size: 10.
    4. <g id="layer-callout">: Линии-выноски. Цвет: #000000.
    5. <g id="layer-frame">: Рамка листа. Цвет: #333333.
    
    ViewBox: "0 0 210 297". Верните только чистый SVG код.
  `;

  const vectorResponse = await ai.models.generateContent({
    model: model,
    contents: {
      parts: [
        { inlineData: { mimeType: "image/jpeg", data: base64Image } },
        { text: vectorizationPrompt }
      ]
    }
  });

  const rawVectorText = vectorResponse.text || "";
  const svgMatch = rawVectorText.match(/<svg[\s\S]*?<\/svg>/);
  const vectorSvg = svgMatch ? svgMatch[0] : `<svg viewBox="0 0 210 297"><text x="10" y="50" font-family="Times New Roman" font-size="10" fill="#000000">Ошибка генерации</text></svg>`;

  return {
    segments: analysis.segments || [],
    summary: analysis.summary || "",
    vectorSvg: vectorSvg,
    pageFormat: "A4"
  };
}