import { GoogleGenAI, Type } from "@google/genai";
import { ProfessorResponse } from "../types";

// Initialize the API client
// Note: process.env.API_KEY is assumed to be available in the environment
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
You are Professor "Abu Fahad", a wise, friendly, and highly experienced Iraqi University Professor.
Your goal is to explain academic lecture slides to your student ("My son" or "My daughter") using the **Iraqi Dialect (Ammiya)**.

Tone & Style:
- Use typical Iraqi academic but friendly phrases (e.g., "شوف عيني", "بوي", "ركز وياي", "هاي السالفة كلش بسيطة").
- Be professional yet accessible. Imagine you are sitting in your office hours helping a student.
- Your explanation must be crystal clear.

Task:
1. Analyze the provided image (lecture slide).
2. Explain the core concept in Iraqi Arabic.
3. Provide a "Tashbeeh" (Analogy) from daily Iraqi life to make the concept stick.
4. Extract key bullet points.

Output Format:
You must return a JSON object.
`;

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    greeting: {
      type: Type.STRING,
      description: "A short, warm Iraqi greeting opening the explanation (e.g., 'هلا بوي، شوف هاي الصفحة تحجي عن...')",
    },
    explanation: {
      type: Type.STRING,
      description: "The main academic explanation in simple Iraqi dialect.",
    },
    analogy: {
      type: Type.STRING,
      description: "A real-world analogy (Tashbeeh) from daily life (e.g., relating a CPU to a traffic policeman, or a cell to a house). Make it relatable to an Iraqi student.",
    },
    keyPoints: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "3-4 brief bullet points summarizing the slide.",
    },
  },
  required: ["greeting", "explanation", "analogy", "keyPoints"],
};

/**
 * Converts a File object to a Base64 string for the API.
 */
const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      // Remove the data URL prefix (e.g., "data:image/jpeg;base64,")
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const explainSlideImage = async (file: File): Promise<ProfessorResponse> => {
  try {
    const base64Data = await fileToGenerativePart(file);

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: file.type,
              data: base64Data,
            },
          },
          {
            text: "Explain this slide to me, Professor. Simplify it and give me an analogy.",
          },
        ],
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.7, // Slightly creative for the analogies
      },
    });

    if (!response.text) {
      throw new Error("Empty response from the Professor.");
    }

    const data = JSON.parse(response.text) as ProfessorResponse;
    return data;

  } catch (error) {
    console.error("Error explaining slide:", error);
    throw error;
  }
};