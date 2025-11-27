
import { GoogleGenAI } from "@google/genai";

const fileToGenerativePart = async (file: File) => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

export const extractReraNumber = async (imageFile: File): Promise<string> => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        throw new Error("API_KEY environment variable not set");
    }
    const ai = new GoogleGenAI({ apiKey });

    const imagePart = await fileToGenerativePart(imageFile);

    const prompt = `You are an intelligent document-scanning assistant specializing in UP-RERA registration numbers.
Analyze the provided image and follow these instructions precisely.

1.  Scan the image and extract text.
2.  Identify the UP-RERA number. The number must start with the prefix "UPRERA" (case-insensitive) followed by an alphanumeric series. Examples: UPRERA123456, UPRERA-A1234, UPRERA2021XYZ.
3.  Provide a response based on your findings:
    *   If you find one or more valid UP-RERA numbers, return ONLY the most complete and likely one. Do not add any extra text.
    *   If you cannot find any text that matches the UP-RERA pattern, return the exact string "NOT_FOUND".`;

    const response = await ai.models.generateContent({
        model: 'gemini-flash-latest',
        contents: { parts: [imagePart, { text: prompt }] },
    });
    
    const text = response.text?.trim();

    if (!text) {
        return "NOT_FOUND";
    }

    return text;
};
