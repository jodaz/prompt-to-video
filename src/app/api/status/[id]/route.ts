import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export async function GET(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const params = await props.params;
    const { id } = params;
    
    // The id is the operation name, decode it because it contains slashes
    const decodedId = decodeURIComponent(id);

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: "GEMINI_API_KEY is not configured" }, { status: 500 });
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
    });

    // Retrieve the operation status
    const operation = await ai.operations.getVideosOperation({
      operation: { name: decodedId } as any
    });

    if (operation.done) {
      if (operation.error) {
        return NextResponse.json({ 
          done: true, 
          status: "FAILED", 
          error: operation.error 
        });
      }

      const video = operation.response?.generatedVideos?.[0]?.video;
      
      // Prefer URL, fallback to base64
      let videoUrl = video?.uri;
      if (!videoUrl && video?.videoBytes) {
        videoUrl = `data:${video.mimeType || 'video/mp4'};base64,${video.videoBytes}`;
      }

      return NextResponse.json({ 
        done: true, 
        status: "COMPLETED", 
        videoUrl 
      });
    }

    return NextResponse.json({ 
      done: false, 
      status: "PROCESSING" 
    });
  } catch (error: any) {
    console.error("Status check error:", error);
    return NextResponse.json({ 
      error: error.message || "Failed to check status" 
    }, { status: 500 });
  }
}
