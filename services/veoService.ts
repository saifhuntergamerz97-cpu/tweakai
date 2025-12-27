
import { GoogleGenAI } from "@google/genai";
import { GenerationParams } from "../types";

export const generateVideo = async (params: GenerationParams, onStatusChange: (status: string) => void): Promise<string> => {
  // Use a fresh instance to ensure the latest API key from aistudio dialog
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const fullPrompt = params.style !== 'none' 
    ? `${params.description}. Style: ${params.style}`
    : params.description;

  onStatusChange("Initializing neural engine...");
  
  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: fullPrompt,
      config: {
        numberOfVideos: 1,
        resolution: '1080p',
        aspectRatio: params.aspectRatio
      }
    });

    const statusMessages = [
      "Dreaming up your vision...",
      "Synthesizing high-fidelity frames...",
      "Applying artistic textures...",
      "Simulating cinematic motion...",
      "Polishing visual details...",
      "Encoding final masterpiece...",
      "Almost ready to show you..."
    ];

    let messageIndex = 0;
    while (!operation.done) {
      onStatusChange(statusMessages[messageIndex % statusMessages.length]);
      messageIndex++;
      
      // Poll every 10 seconds as per guidelines
      await new Promise(resolve => setTimeout(resolve, 10000));
      
      try {
        operation = await ai.operations.getVideosOperation({ operation: operation });
      } catch (pollError: any) {
        if (pollError?.message?.includes("Requested entity was not found")) {
            throw new Error("AUTH_REQUIRED");
        }
        throw pollError;
      }
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) {
      throw new Error("No video generated in the response.");
    }

    onStatusChange("Downloading result...");
    const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
    const blob = await response.blob();
    return URL.createObjectURL(blob);
    
  } catch (error: any) {
    if (error?.message?.includes("Requested entity was not found") || error === "AUTH_REQUIRED") {
      throw new Error("AUTH_REQUIRED");
    }
    console.error("Video Generation Error:", error);
    throw error;
  }
};
