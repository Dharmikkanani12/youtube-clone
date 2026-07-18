/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from "react";
import { 
  X, 
  Upload, 
  Sparkles, 
  Loader2, 
  Check, 
  Image as ImageIcon, 
  Video as VideoIcon,
  HelpCircle,
  Hash
} from "lucide-react";

interface UploadModalProps {
  onClose: () => void;
  onUploadSuccess: (video: any) => void;
  creatorName: string;
  creatorAvatar: string;
}

export default function UploadModal({
  onClose,
  onUploadSuccess,
  creatorName,
  creatorAvatar
}: UploadModalProps) {
  // Wizard steps: 0 = Pick file / select template, 1 = Fill metadata / AI generation
  const [step, setStep] = useState(0);
  
  const [draftTitle, setDraftTitle] = useState("");
  const [category, setCategory] = useState("Technology");
  
  const [finalTitle, setFinalTitle] = useState("");
  const [finalDescription, setFinalDescription] = useState("");
  const [finalTags, setFinalTags] = useState<string[]>([]);
  const [tagsInput, setTagsInput] = useState("");
  
  const [videoUrl, setVideoUrl] = useState("https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4");
  const [thumbnailUrl, setThumbnailUrl] = useState("https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=800&q=80");
  const [duration, setDuration] = useState("05:30");

  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  // File drag & drop + selector state
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("video/")) {
      alert("Please select a valid video file.");
      return;
    }

    // Create local object URL
    const localUrl = URL.createObjectURL(file);
    setVideoUrl(localUrl);

    // Set default thumbnail to first preset or a gorgeous random frame-like preset
    setThumbnailUrl("https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80");

    // Extract file name without extension for draft & final titles
    const nameWithoutExt = file.name.substring(0, file.name.lastIndexOf('.')) || file.name;
    setDraftTitle(nameWithoutExt);
    setFinalTitle(nameWithoutExt);

    // Try to get duration using a temporary video element
    const tempVideo = document.createElement("video");
    tempVideo.preload = "metadata";
    tempVideo.src = localUrl;
    tempVideo.onloadedmetadata = () => {
      const durationSecs = tempVideo.duration;
      if (durationSecs && !isNaN(durationSecs)) {
        const mins = Math.floor(durationSecs / 60);
        const secs = Math.floor(durationSecs % 60);
        const formattedDuration = `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
        setDuration(formattedDuration);
      }
    };

    setStep(1);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleZoneClick = () => {
    fileInputRef.current?.click();
  };

  // Preloaded royalty-free stock streams
  const stockStreams = [
    {
      name: "Scenic Coastline Drive",
      url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
      thumb: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
      duration: "04:15",
      category: "Travel"
    },
    {
      name: "Retro Gaming Playthrough",
      url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
      thumb: "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80",
      duration: "06:40",
      category: "Gaming"
    },
    {
      name: "Coffee Brewing Masterclass",
      url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
      thumb: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80",
      duration: "03:10",
      category: "Cooking"
    },
  ];

  // Thumbnail Presets
  const thumbnailPresets = [
    "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80", // Tech Workspace
    "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80", // Gaming Rig
    "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80", // Modular Synth
    "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80"  // Flatlay Cooking
  ];

  const handleSelectStock = (stream: any) => {
    setVideoUrl(stream.url);
    setThumbnailUrl(stream.thumb);
    setDuration(stream.duration);
    setCategory(stream.category);
    setDraftTitle(`My epic ${stream.name}`);
    setStep(1);
  };

  // Brainstorm details using server-side Gemini
  const handleAIBrainstorm = async () => {
    if (!draftTitle.trim()) {
      alert("Please enter a starting draft title/topic first!");
      return;
    }
    setIsGeneratingAI(true);
    try {
      const response = await fetch("/api/generate-metadata", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          titleInput: draftTitle.trim(),
          category
        })
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);

      setFinalTitle(data.title || draftTitle);
      setFinalDescription(data.description || "");
      setFinalTags(data.tags || []);
    } catch (err) {
      console.error("AI Generation Error:", err);
      // Fallback
      setFinalTitle(`PRO MASTERCLASS: ${draftTitle}`);
      setFinalDescription(`### Summary of Video:\nIn this video we study ${draftTitle}.\n\n### Chapters:\n0:00 Introduction\n1:30 Concept Deep Dive\n3:45 Wrap-up\n\nHope you subscribe!`);
      setFinalTags(["tutorials", category.toLowerCase(), "ideas"]);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleAddTag = () => {
    if (!tagsInput.trim()) return;
    const cleanTag = tagsInput.trim().replace(/#/g, "");
    if (!finalTags.includes(cleanTag)) {
      setFinalTags([...finalTags, cleanTag]);
    }
    setTagsInput("");
  };

  const handleRemoveTag = (indexToRemove: number) => {
    setFinalTags(finalTags.filter((_, idx) => idx !== indexToRemove));
  };

  const handlePublish = () => {
    if (!finalTitle.trim() || !videoUrl) {
      alert("Please ensure the video has a title and stream URL.");
      return;
    }

    setIsPublishing(true);
    setTimeout(async () => {
      try {
        const response = await fetch("/api/videos", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: finalTitle.trim(),
            description: finalDescription,
            videoUrl,
            thumbnailUrl,
            duration,
            category,
            tags: finalTags,
            creatorName,
            creatorAvatar
          })
        });
        const data = await response.json();
        onUploadSuccess(data);
      } catch (err) {
        console.error("Publish failed:", err);
        alert("Publish failed. Please try again.");
      } finally {
        setIsPublishing(false);
      }
    }, 1000);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-[#0a0a0a] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-[0_25px_50px_rgba(0,0,0,0.6)] animate-fade-in">
        
        {/* Header */}
        <div className="p-4 border-b border-white/5 flex items-center justify-between bg-zinc-950/85">
          <div className="flex items-center gap-2">
            <Upload className="w-5 h-5 text-indigo-400" />
            <h3 className="font-extrabold text-sm text-zinc-100 tracking-wide uppercase">
              STUDIO BROADCAST UPLOADER
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-white/5 rounded-full text-zinc-400 hover:text-white transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Wizard viewport */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {step === 0 && (
            <div className="space-y-6">
              {/* Hidden file input */}
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="video/*"
                onChange={handleFileChange}
              />

              {/* Drag & Drop Visual Box */}
              <div 
                onClick={handleZoneClick}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-8 text-center space-y-4 cursor-pointer transition-all duration-300 group ${
                  isDragging 
                    ? "border-indigo-500 bg-indigo-500/10 shadow-[0_0_20px_rgba(99,102,241,0.15)]" 
                    : "border-white/10 hover:border-indigo-500/40 bg-white/3"
                }`}
              >
                <div className="w-14 h-14 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto group-hover:scale-105 transition-transform duration-300 shadow-md border border-indigo-500/25">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-zinc-200">
                    {isDragging ? "Drop your video file here!" : "Drag & Drop files or Select a Broadcast"}
                  </h4>
                  <p className="text-[11px] text-zinc-500 mt-1">Supports MP4, MOV, or WebM · Up to 2 GB video files</p>
                </div>
                <button 
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleZoneClick();
                  }}
                  className="bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-white text-xs font-bold py-1.5 px-4 rounded-lg transition shadow-md cursor-pointer border border-white/5"
                >
                  Select Local File
                </button>
              </div>

              {/* Template Stock Selection bar */}
              <div className="space-y-3">
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest flex items-center gap-1">
                  <VideoIcon className="w-3 h-3 text-indigo-400" /> Quick Import Template Stock
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {stockStreams.map((stream, idx) => (
                    <div
                      key={idx}
                      onClick={() => handleSelectStock(stream)}
                      className="bg-[#0c0c0c] border border-white/5 hover:border-indigo-500/30 rounded-xl p-3 flex flex-col justify-between cursor-pointer hover:bg-white/5 transition duration-150 shadow-md"
                    >
                      <img 
                        src={stream.thumb} 
                        alt={stream.name} 
                        className="w-full aspect-video object-cover rounded-lg mb-2 border border-white/5"
                      />
                      <div className="text-left">
                        <h5 className="text-xs font-bold text-zinc-200 truncate">{stream.name}</h5>
                        <p className="text-[10px] text-zinc-500 mt-0.5">{stream.duration} · {stream.category}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              {/* Draft Input for Gemini Brainstorming */}
              <div className="bg-[#0f0f1c] border border-indigo-500/20 shadow-[0_0_20px_rgba(99,102,241,0.05)] p-4.5 rounded-2xl space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold text-zinc-100 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    GEMINI CONTENT ASSISTANT
                  </h4>
                  <span className="text-[9px] bg-indigo-500/15 text-indigo-300 font-extrabold px-1.5 py-0.5 rounded border border-indigo-500/30">
                    GEMINI-3.5-FLASH
                  </span>
                </div>
                <p className="text-[10px] text-zinc-400 leading-relaxed">
                  Enter your starting draft title and selected category. Our server-side AI will generate a highly optimized title, structured description with chapters, and SEO tags instantly!
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    placeholder="E.g. Building a custom mechanical keyboard from scratch..."
                    value={draftTitle}
                    onChange={(e) => setDraftTitle(e.target.value)}
                    className="flex-1 bg-[#050505] border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="bg-[#050505] border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-indigo-500"
                  >
                    {["Technology", "Design", "Gaming", "Cooking", "Music", "Travel", "Podcasts"].map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <button
                  onClick={handleAIBrainstorm}
                  disabled={isGeneratingAI || !draftTitle.trim()}
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs py-2 rounded-xl shadow-[0_4px_12px_rgba(79,70,229,0.3)] transition cursor-pointer"
                >
                  {isGeneratingAI ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Brainstorming video parameters...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                      <span>Generate Viral Metadata with Gemini AI</span>
                    </>
                  )}
                </button>
              </div>

              {/* Form Fields: Publisher details */}
              <div className="space-y-4 text-left">
                
                {/* Generated Video Title */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Video Title</label>
                  <input
                    type="text"
                    placeholder="Enter final optimized title..."
                    value={finalTitle}
                    onChange={(e) => setFinalTitle(e.target.value)}
                    className="w-full bg-[#050505] border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                {/* Video description */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Markdown Description</label>
                  <textarea
                    placeholder="Explain what your broadcast covers..."
                    value={finalDescription}
                    onChange={(e) => setFinalDescription(e.target.value)}
                    rows={4}
                    className="w-full bg-[#050505] border border-white/10 rounded-lg p-3 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>

                {/* Core Video URL & Duration */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Video Stream URL</label>
                    <input
                      type="text"
                      placeholder="Paste MP4 URL link..."
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className="w-full bg-[#050505] border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Duration (MM:SS)</label>
                    <input
                      type="text"
                      placeholder="E.g. 10:45"
                      value={duration}
                      onChange={(e) => setDuration(e.target.value)}
                      className="w-full bg-[#050505] border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                </div>

                {/* Thumbnail Picker */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Custom Thumbnail</label>
                  <input
                    type="text"
                    placeholder="Paste direct image URL link..."
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    className="w-full bg-[#050505] border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none"
                  />
                  
                  {/* Thumbnail presets */}
                  <div className="flex gap-2 items-center overflow-x-auto py-1">
                    <span className="text-[9px] font-bold text-zinc-500 uppercase flex items-center gap-0.5"><ImageIcon className="w-3 h-3" /> Presets:</span>
                    {thumbnailPresets.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setThumbnailUrl(preset)}
                        className={`w-14 aspect-video rounded-md overflow-hidden flex-shrink-0 border-2 cursor-pointer transition ${
                          thumbnailUrl === preset ? "border-indigo-500 scale-95" : "border-white/5 hover:border-white/20"
                        }`}
                      >
                        <img src={preset} alt="preset thumbnail" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Tags custom creator */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Search Tags</label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Add custom tags..."
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), handleAddTag())}
                      className="flex-1 bg-[#050505] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleAddTag}
                      className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 rounded-lg text-xs font-bold cursor-pointer border border-white/5"
                    >
                      Add
                    </button>
                  </div>

                  {/* Render tag list */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {finalTags.map((tag, idx) => (
                      <span 
                        key={idx} 
                        className="text-[10px] font-bold uppercase bg-indigo-500/10 border border-indigo-950/40 text-indigo-400 pl-2.5 pr-1 py-0.5 rounded-full flex items-center gap-1.5"
                      >
                        #{tag}
                        <button 
                          type="button" 
                          onClick={() => handleRemoveTag(idx)}
                          className="w-4 h-4 rounded-full bg-indigo-500/20 text-indigo-400 hover:bg-indigo-500 hover:text-white flex items-center justify-center text-[8px] cursor-pointer"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>

        {/* Footer controls */}
        <div className="p-4 border-t border-white/5 flex justify-between bg-zinc-950/85">
          <button
            onClick={() => (step === 1 ? setStep(0) : onClose())}
            className="px-4 py-2 border border-white/10 text-zinc-400 hover:text-white hover:bg-white/5 font-bold text-xs rounded-xl cursor-pointer transition"
          >
            {step === 1 ? "Back" : "Cancel"}
          </button>
          
          {step === 1 && (
            <button
              onClick={handlePublish}
              disabled={isPublishing || !finalTitle.trim()}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-extrabold text-xs px-5 py-2 rounded-xl shadow-[0_4px_12px_rgba(79,70,229,0.3)] cursor-pointer transition-all duration-200"
            >
              {isPublishing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Publishing Broadcast...</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  <span>Publish Broadcast</span>
                </>
              )}
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
