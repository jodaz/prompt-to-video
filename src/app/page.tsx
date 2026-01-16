"use client";

import { useState } from "react";
import Image from "next/image";
import { Upload, Play, Loader2, Sparkles, Video } from "lucide-react";
import { useDropzone } from "react-dropzone";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [operationId, setOperationId] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("");

  const onDrop = (acceptedFiles: File[]) => {
    const selectedFile = acceptedFiles[0];
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [] },
    multiple: false,
  });

  const generateVideo = async () => {
    if (!file || !prompt) return;

    setIsGenerating(true);
    setStatus("Initializing generation...");
    setVideoUrl(null);

    try {
      // Convert image to base64
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64Image = (reader.result as string).split(",")[1];

        const response = await fetch("/api/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ image: base64Image, prompt }),
        });

        const data = await response.json();
        if (data.operationId) {
          setOperationId(data.operationId);
          pollStatus(data.operationId);
        } else {
          throw new Error(data.error || "Failed to start generation");
        }
      };
    } catch (error: any) {
      console.error(error);
      setStatus("Error: " + error.message);
      setIsGenerating(false);
    }
  };

  const pollStatus = async (id: string) => {
    setStatus("Generating video (this may take a minute)...");
    
    // Encode the ID because it might contain slashes
    const encodedId = encodeURIComponent(id);
    
    const interval = setInterval(async () => {
      try {
        const response = await fetch(`/api/status/${encodedId}`);
        const data = await response.json();

        if (data.done) {
          clearInterval(interval);
          if (data.status === "COMPLETED") {
            setVideoUrl(data.videoUrl);
            setIsGenerating(false);
            setStatus("Generation complete!");
          } else {
            setIsGenerating(false);
            setStatus("Generation failed: " + (data.error?.message || "Unknown error"));
          }
        }
      } catch (error) {
        console.error("Polling error:", error);
      }
    }, 5000);
  };

  return (
    <main className="min-h-screen bg-[#0a0a0a] text-white p-8 md:p-16 flex flex-col items-center">
      <div className="max-w-4xl w-full space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-purple-400">
            <Sparkles className="w-3 h-3" />
            <span>Powered by Veo 3.1</span>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tighter bg-gradient-to-b from-white to-white/50 bg-clip-text text-transparent">
            Product to Video
          </h1>
          <p className="text-zinc-400 text-lg md:text-xl max-w-2xl mx-auto">
            Transform static product shots into high-end cinematic commercials in seconds.
          </p>
        </div>

        {/* Studio Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column: Input */}
          <div className="space-y-6">
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 space-y-6 backdrop-blur-sm">
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Product Image</label>
                <div
                  {...getRootProps()}
                  className={`relative aspect-square rounded-2xl border-2 border-dashed transition-all duration-300 flex flex-col items-center justify-center cursor-pointer overflow-hidden ${
                    isDragActive ? "border-purple-500 bg-purple-500/10" : "border-zinc-800 hover:border-zinc-700 bg-zinc-950/50"
                  }`}
                >
                  <input {...getInputProps()} />
                  {preview ? (
                    <Image src={preview} alt="Preview" fill className="object-contain p-4" />
                  ) : (
                    <div className="text-center space-y-3 p-8">
                      <div className="w-12 h-12 rounded-full bg-zinc-900 flex items-center justify-center mx-auto">
                        <Upload className="w-6 h-6 text-zinc-400" />
                      </div>
                      <div className="space-y-1">
                        <p className="text-sm font-medium">Click or drag image</p>
                        <p className="text-xs text-zinc-500">PNG, JPG up to 10MB</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Product Action</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g., Make it float in zero gravity with neon lighting"
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-purple-500/50 focus:border-purple-500 outline-none transition-all resize-none h-32"
                />
              </div>

              <button
                onClick={generateVideo}
                disabled={!file || !prompt || isGenerating}
                className="w-full py-4 px-6 bg-white text-black font-semibold rounded-2xl hover:bg-zinc-200 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 group"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <Video className="w-5 h-5 transition-transform group-hover:scale-110" />
                    <span>Generate Cinematic Video</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Right Column: Result */}
          <div className="relative">
            <div className="bg-zinc-900/50 border border-zinc-800 rounded-3xl p-6 h-full flex flex-col backdrop-blur-sm min-h-[400px]">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-sm font-medium text-zinc-300 flex items-center gap-2">
                  <Play className="w-4 h-4" />
                  Commercial Output
                </h2>
                {isGenerating && (
                  <div className="flex items-center gap-2 text-xs text-purple-400">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-purple-500"></span>
                    </span>
                    Generating
                  </div>
                )}
              </div>

              <div className="flex-1 flex flex-col items-center justify-center relative rounded-2xl bg-zinc-950/50 border border-zinc-800 overflow-hidden">
                {videoUrl ? (
                  <video
                    src={videoUrl}
                    controls
                    autoPlay
                    loop
                    className="w-full h-full object-contain"
                  />
                ) : isGenerating ? (
                  <div className="text-center space-y-4 p-8">
                    <div className="w-16 h-16 rounded-full border-4 border-t-purple-500 border-zinc-800 animate-spin mx-auto" />
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{status}</p>
                      <p className="text-xs text-zinc-500">Our AI is crafting your masterpiece</p>
                    </div>
                  </div>
                ) : (
                  <div className="text-center space-y-3 p-8 opacity-40">
                    <div className="w-12 h-12 rounded-full bg-zinc-900 flex items-center justify-center mx-auto">
                      <Video className="w-6 h-6 text-zinc-400" />
                    </div>
                    <p className="text-xs font-medium">Video will appear here</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
        
        {/* Footer */}
        <footer className="text-center pt-8 border-t border-zinc-900">
          <p className="text-zinc-600 text-xs">
            © 2026 Veo Studio. Powered by Google AI & Veo 3.1 API.
          </p>
        </footer>
      </div>
    </main>
  );
}
