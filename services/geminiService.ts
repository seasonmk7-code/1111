
import { GoogleGenAI, Type } from "@google/genai";
import { GeminiResponse } from "../types";

export const processImageWithGemini = async (base64Image: string): Promise<GeminiResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const prompt = `
    Analyze the uploaded image which contains a student or classroom roster table.
    1. Identify all rows in the table.
    2. Focus specifically on the column labeled 'TA' (or similar status column).
    3. Filter and extract data ONLY for rows where the 'TA' value is 'Alive'.
    4. For each 'Alive' row, extract:
       - 'pa': The name of the PA/Teacher/Assistant associated with the student.
       - 'classroom': The name or number of the classroom.
       - 'level': The level (级别) or grade of the student/class (if available).
       - 'ta': The status value (which should be 'Alive').

    If multiple rows belong to the same PA and Classroom, include all of them individually.
    Return the result in a clean JSON format.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: base64Image.split(',')[1],
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            records: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  pa: { type: Type.STRING, description: "PA teacher name" },
                  classroom: { type: Type.STRING, description: "Classroom name or ID" },
                  level: { type: Type.STRING, description: "Level or grade of the student" },
                  ta: { type: Type.STRING, description: "Status value, should be Alive" }
                },
                required: ["pa", "classroom", "ta"]
              }
            }
          },
          required: ["records"]
        }
      },
    });

    const text = response.text || '{"records": []}';
    return JSON.parse(text) as GeminiResponse;
  } catch (error) {
    console.error("Gemini Processing Error:", error);
    throw error;
  }
};
