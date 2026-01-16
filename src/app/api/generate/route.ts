import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export async function POST(req: Request) {
  try {
    const { image, prompt } = await req.json();

    if (!image || !prompt) {
      return NextResponse.json({ error: "Missing image or prompt" }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: "GEMINI_API_KEY is not configured" }, { status: 500 });
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    const cinematicPrompt = `Professional product commercial of the product in the image. ${prompt}. Studio lighting, 4k, cinematic motion, synchronized high-quality foley sound effects.`;

    const operation = await ai.models.generateVideos({
      model: "veo-3.1-generate-preview",
      prompt: cinematicPrompt,
      image: {
        imageBytes: image,
        mimeType: "image/png",
      },
      config: {
        aspectRatio: "16:9",
        durationSeconds: 8,
      },
    });

    // The operation name is the unique identifier for polling
    return NextResponse.json({ operationId: operation.name });
  } catch (error: any) {
    console.error("Generate error:", error);
    return NextResponse.json({ error: error.message || "Failed to start generation" }, { status: 500 });
  }
}
