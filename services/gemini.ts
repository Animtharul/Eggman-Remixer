import { GoogleGenAI, Modality } from "@google/genai";

// Helper to clean base64 string if it contains the data URL prefix
const cleanBase64 = (dataUrl: string): string => {
  const matches = dataUrl.match(/^data:(.+);base64,(.+)$/);
  if (matches && matches.length === 3) {
    return matches[2];
  }
  return dataUrl;
};

export const generateRemix = async (
  base64Image: string,
  mimeType: string,
  prompt: string,
  aspectRatio: string
): Promise<string> => {
  try {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      throw new Error("API Key is missing. Please check your environment configuration.");
    }

    const ai = new GoogleGenAI({ apiKey });
    
    // Prepare the image part
    const imagePart = {
      inlineData: {
        data: cleanBase64(base64Image),
        mimeType: mimeType,
      },
    };

    // Prepare the text prompt part
    // We append the aspect ratio instruction to the prompt since gemini-2.5-flash-image 
    // via generateContent doesn't support aspectRatio in config.
    const finalPrompt = `${prompt}\n\nOutput image aspect ratio: ${aspectRatio}`;

    const textPart = {
      text: finalPrompt,
    };

    // Call the model
    // Model: gemini-2.5-flash-image (Nano Banana) is optimized for image editing/generation tasks
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [imagePart, textPart],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    // Extract the generated image
    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) {
      throw new Error("No content generated.");
    }

    const contentParts = candidates[0].content?.parts;
    if (!contentParts || contentParts.length === 0) {
      throw new Error("Generated content is empty.");
    }

    // Find the image part in the response
    const generatedImagePart = contentParts.find(
      (part) => part.inlineData && part.inlineData.data
    );

    if (!generatedImagePart || !generatedImagePart.inlineData) {
      throw new Error("No image data found in the response.");
    }

    return `data:image/png;base64,${generatedImagePart.inlineData.data}`;

  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate image remix.");
  }
};