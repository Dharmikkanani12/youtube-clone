/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { 
  Sparkles, 
  Video, 
  Wand2, 
  Image as ImageIcon, 
  Film, 
  Sliders, 
  Loader2, 
  Play, 
  CheckCircle, 
  Download, 
  Maximize2, 
  FileText, 
  Check, 
  RotateCcw,
  Volume2,
  Plus,
  ArrowRight,
  Eye,
  Layers,
  Settings,
  BarChart3
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Video as VideoType, ShortVideo, Channel } from "../types";
import CreatorAnalytics from "./CreatorAnalytics";

interface AICreatorStudioProps {
  videos: VideoType[];
  shorts: ShortVideo[];
  onAddGeneratedVideo: (video: VideoType) => void;
  creatorName: string;
  creatorAvatar: string;
  userChannel: Channel;
}

export default function AICreatorStudio({
  videos,
  shorts,
  onAddGeneratedVideo,
  creatorName,
  creatorAvatar,
  userChannel
}: AICreatorStudioProps) {
  const [activeTab, setActiveTab] = useState<"generate" | "edit" | "thumbnail" | "analytics">("analytics");

  // --- TAB 1: VIDEO GENERATION STATE ---
  const [genPrompt, setGenPrompt] = useState("");
  const [genStyle, setGenStyle] = useState("cyberpunk");
  const [genAspect, setGenAspect] = useState<"16:9" | "9:16">("16:9");
  const [genDuration, setGenDuration] = useState("10");
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  const [videoGenProgress, setVideoGenProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState("");
  
  // Generated result
  const [generatedVideoResult, setGeneratedVideoResult] = useState<{
    title: string;
    description: string;
    tags: string[];
    videoUrl: string;
    thumbnailUrl: string;
    duration: string;
    script: string;
    captions: { time: number; text: string }[];
  } | null>(null);
  
  const [isPublishingGenVideo, setIsPublishingGenVideo] = useState(false);
  const [hasPublishedGenVideo, setHasPublishedGenVideo] = useState(false);

  // --- TAB 2: VIDEO EDITING STATE ---
  const [selectedVideoId, setSelectedVideoId] = useState("");
  const [editPrompt, setEditPrompt] = useState("");
  const [editPreset, setEditPreset] = useState("cinematic");
  const [includeCaptions, setIncludeCaptions] = useState(true);
  const [isEditingVideo, setIsEditingVideo] = useState(false);
  const [editProgress, setEditProgress] = useState(0);
  
  // Edited result
  const [editedVideoResult, setEditedVideoResult] = useState<{
    originalVideo: VideoType;
    title: string;
    description: string;
    tags: string[];
    filterClass: string;
    captions: { time: number; text: string }[];
    logs: string[];
    soundTrackName: string;
  } | null>(null);

  const editVideoRef = useRef<HTMLVideoElement>(null);
  const [editCurrentTime, setEditCurrentTime] = useState(0);
  const [activeCaption, setActiveCaption] = useState("");

  // --- TAB 3: THUMBNAIL GENERATOR STATE ---
  const [imgPrompt, setImgPrompt] = useState("");
  const [imgStyle, setImgStyle] = useState("minimalism");
  const [imgAspect, setImgAspect] = useState("16:9");
  const [imgHeadline, setImgHeadline] = useState("");
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [imageResult, setImageResult] = useState<{
    url: string;
    isFallback: boolean;
    keywords: string[];
    headlineText: string;
    styleConfig: {
      bgColor: string;
      textColor: string;
      badgeColor: string;
      fontFamily: string;
    };
  } | null>(null);

  // Interval for simulated generation workflows
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isGeneratingVideo) {
      setVideoGenProgress(0);
      const msgs = [
        "Connecting to Gemini API...",
        "Analyzing prompt and semantic tags...",
        "Structuring director blueprints...",
        "Synthesizing high-fidelity video frames...",
        "Rendering audio wavelengths...",
        "Assembling final HD stream MP4..."
      ];
      setProgressMsg(msgs[0]);

      timer = setInterval(() => {
        setVideoGenProgress((prev) => {
          const next = prev + 5;
          const msgIdx = Math.min(Math.floor((next / 100) * msgs.length), msgs.length - 1);
          setProgressMsg(msgs[msgIdx]);
          if (next >= 100) {
            clearInterval(timer);
            return 100;
          }
          return next;
        });
      }, 250);
    }
    return () => clearInterval(timer);
  }, [isGeneratingVideo]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isEditingVideo) {
      setEditProgress(0);
      timer = setInterval(() => {
        setEditProgress((prev) => {
          if (prev >= 100) {
            clearInterval(timer);
            return 100;
          }
          return prev + 10;
        });
      }, 150);
    }
    return () => clearInterval(timer);
  }, [isEditingVideo]);

  // Synchronize captions during Edited Video playback
  useEffect(() => {
    if (!editedVideoResult || !editedVideoResult.captions.length) return;
    const currentCap = editedVideoResult.captions.find(
      (c, idx) => {
        const nextCap = editedVideoResult.captions[idx + 1];
        if (nextCap) {
          return editCurrentTime >= c.time && editCurrentTime < nextCap.time;
        }
        return editCurrentTime >= c.time;
      }
    );
    setActiveCaption(currentCap ? currentCap.text : "");
  }, [editCurrentTime, editedVideoResult]);

  // --- ACTION: GENERATE VIDEO ---
  const handleGenerateVideoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!genPrompt.trim()) return;

    setIsGeneratingVideo(true);
    setGeneratedVideoResult(null);
    setHasPublishedGenVideo(false);

    try {
      const response = await fetch("/api/ai/generate-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: genPrompt.trim(),
          style: genStyle,
          aspectRatio: genAspect,
          duration: genDuration
        })
      });
      const data = await response.json();
      
      // Delay slightly if fast to let the visual progress bar feel realistic
      setTimeout(() => {
        setGeneratedVideoResult(data);
        setIsGeneratingVideo(false);
      }, 1500);
    } catch (err) {
      console.error("AI video generation failed:", err);
      alert("AI Video generation hit a glitch. Please try again!");
      setIsGeneratingVideo(false);
    }
  };

  // --- ACTION: PUBLISH GENERATED VIDEO ---
  const handlePublishGeneratedVideo = async () => {
    if (!generatedVideoResult || isPublishingGenVideo) return;
    setIsPublishingGenVideo(true);

    try {
      const response = await fetch("/api/videos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: generatedVideoResult.title,
          description: `🎥 AI Generated Concept: ${genPrompt}\n\n${generatedVideoResult.description}`,
          videoUrl: generatedVideoResult.videoUrl,
          thumbnailUrl: generatedVideoResult.thumbnailUrl,
          duration: generatedVideoResult.duration,
          category: "AI Design",
          tags: generatedVideoResult.tags,
          creatorName: `${creatorName} (AI Generated)`,
          creatorAvatar: creatorAvatar
        })
      });
      const data = await response.json();
      onAddGeneratedVideo(data);
      setHasPublishedGenVideo(true);
      setIsPublishingGenVideo(false);
    } catch (err) {
      console.error("Failed to publish AI video:", err);
      alert("Could not publish the video. Try again!");
      setIsPublishingGenVideo(false);
    }
  };

  // --- ACTION: EDIT VIDEO ---
  const handleEditVideoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVideoId) {
      alert("Please select a video to edit.");
      return;
    }

    setIsEditingVideo(true);
    setEditedVideoResult(null);

    try {
      const response = await fetch("/api/ai/edit-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoId: selectedVideoId,
          editPrompt: editPrompt.trim(),
          presetStyle: editPreset,
          includeCaptions
        })
      });
      const data = await response.json();
      const original = videos.find(v => v.id === selectedVideoId) || videos[0];

      setTimeout(() => {
        setEditedVideoResult({
          originalVideo: original,
          title: data.title,
          description: data.description,
          tags: data.tags,
          filterClass: data.filterClass,
          captions: data.captions,
          logs: data.logs,
          soundTrackName: data.soundTrackName
        });
        setIsEditingVideo(false);
      }, 1800);
    } catch (err) {
      console.error("AI editing failed:", err);
      alert("AI Video Editor ran into an issue.");
      setIsEditingVideo(false);
    }
  };

  // --- ACTION: GENERATE THUMBNAIL IMAGE ---
  const handleGenerateImageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imgPrompt.trim()) return;

    setIsGeneratingImage(true);
    setImageResult(null);

    try {
      const response = await fetch("/api/ai/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: imgPrompt.trim(),
          style: imgStyle,
          aspectRatio: imgAspect,
          headline: imgHeadline.trim()
        })
      });
      const data = await response.json();
      setImageResult(data);
    } catch (err) {
      console.error("AI Image failed:", err);
      alert("AI Image Generator failed.");
    } finally {
      setIsGeneratingImage(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto text-left animate-fade-in pb-12">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400 animate-pulse" />
            AI CREATOR STUDIO
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Synthesize, enhance, and design state-of-the-art media assets using Gemini models
          </p>
        </div>

        {/* Tab Selection Row */}
        <div className="flex bg-[#0c0c0c] border border-white/5 p-1 rounded-xl gap-1 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab("analytics")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition duration-150 cursor-pointer shrink-0 ${
              activeTab === "analytics"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Analytics</span>
          </button>
          <button
            onClick={() => setActiveTab("generate")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition duration-150 cursor-pointer shrink-0 ${
              activeTab === "generate"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>Video Generator</span>
          </button>
          <button
            onClick={() => setActiveTab("edit")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition duration-150 cursor-pointer ${
              activeTab === "edit"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>AI Editor</span>
          </button>
          <button
            onClick={() => setActiveTab("thumbnail")}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition duration-150 cursor-pointer ${
              activeTab === "thumbnail"
                ? "bg-indigo-600 text-white shadow-md"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Thumbnail Maker</span>
          </button>
        </div>
      </div>

      {/* --- TAB 1: VIDEO GENERATOR VIEW --- */}
      {activeTab === "generate" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Settings Column */}
          <div className="lg:col-span-5 bg-[#0a0a0a] border border-white/5 p-5 rounded-2xl space-y-6 shadow-2xl">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm uppercase tracking-wider">
              <Film className="w-4 h-4" />
              <span>Prompt Video Blueprints</span>
            </div>

            <form onSubmit={handleGenerateVideoSubmit} className="space-y-4">
              <div className="space-y-2">
                <label className="text-[11px] font-extrabold uppercase text-zinc-500 tracking-wider">
                  Text-To-Video Concept Prompt
                </label>
                <textarea
                  required
                  placeholder="Describe what you want to generate in rich detail... (e.g. 'Cyberpunk cat driving a high-speed vehicle on a neon highway')"
                  value={genPrompt}
                  onChange={(e) => setGenPrompt(e.target.value)}
                  rows={4}
                  className="w-full bg-[#050505] border border-white/10 rounded-lg p-3 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition resize-none"
                />
              </div>

              {/* Style Presets */}
              <div className="space-y-2">
                <label className="text-[11px] font-extrabold uppercase text-zinc-500 tracking-wider">
                  Synthesizer Visual Style
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: "cyberpunk", label: "Cyberpunk" },
                    { id: "cinematic", label: "Cinematic HD" },
                    { id: "anime", label: "Anime" },
                    { id: "retro", label: "Retro Film" },
                    { id: "space", label: "Cosmic Space" }
                  ].map((style) => (
                    <button
                      type="button"
                      key={style.id}
                      onClick={() => setGenStyle(style.id)}
                      className={`px-3 py-2 text-xs font-semibold rounded-lg border text-center transition cursor-pointer ${
                        genStyle === style.id
                          ? "bg-indigo-600/10 border-indigo-500 text-indigo-400 font-bold"
                          : "bg-white/3 border-white/5 text-zinc-400 hover:text-white"
                      }`}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Aspect Ratio & Duration */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-extrabold uppercase text-zinc-500 tracking-wider">
                    Aspect Ratio
                  </label>
                  <select
                    value={genAspect}
                    onChange={(e) => setGenAspect(e.target.value as any)}
                    className="w-full bg-[#050505] border border-white/10 rounded-lg p-2.5 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="16:9">16:9 Landscape</option>
                    <option value="9:16">9:16 Vertical (Clip)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-extrabold uppercase text-zinc-500 tracking-wider">
                    Video Length
                  </label>
                  <select
                    value={genDuration}
                    onChange={(e) => setGenDuration(e.target.value)}
                    className="w-full bg-[#050505] border border-white/10 rounded-lg p-2.5 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="5">5 Seconds</option>
                    <option value="10">10 Seconds</option>
                    <option value="15">15 Seconds</option>
                  </select>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={isGeneratingVideo || !genPrompt.trim()}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs py-3 rounded-xl shadow-[0_4px_15px_rgba(79,70,229,0.35)] transition cursor-pointer"
              >
                {isGeneratingVideo ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Rendering Frame Sequence...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                    <span>Compile AI Video Loop</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Results/Preview Column */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Empty or generating status */}
            {!isGeneratingVideo && !generatedVideoResult && (
              <div className="border border-dashed border-white/5 bg-white/2 rounded-2xl py-20 px-6 text-center space-y-3 flex flex-col items-center justify-center h-full min-h-[400px]">
                <Film className="w-10 h-10 text-zinc-600" />
                <h4 className="font-extrabold text-zinc-300">Your Generated Video Will Appear Here</h4>
                <p className="text-xs text-zinc-500 max-w-sm leading-relaxed">
                  Provide a text prompt on the left and compile. Gemini will craft the titles, tags, script directives, and fetch the ideal high-fidelity loop!
                </p>
              </div>
            )}

            {/* Generating progress */}
            {isGeneratingVideo && (
              <div className="border border-white/5 bg-[#0a0a0a] rounded-2xl p-8 flex flex-col items-center justify-center text-center space-y-6 h-full min-h-[400px]">
                <div className="relative w-20 h-20 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-4 border-indigo-500/10 border-t-indigo-500 animate-spin"></div>
                  <Sparkles className="w-8 h-8 text-indigo-400 animate-pulse" />
                </div>
                <div className="space-y-2 w-full max-w-md">
                  <h4 className="font-extrabold text-zinc-200">Veo Multimodal Engine Active</h4>
                  <p className="text-xs text-zinc-500 animate-pulse">{progressMsg}</p>
                  
                  {/* Progress bar */}
                  <div className="w-full bg-zinc-900 rounded-full h-2 overflow-hidden border border-white/5">
                    <div 
                      className="bg-indigo-500 h-full transition-all duration-300"
                      style={{ width: `${videoGenProgress}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold font-mono text-indigo-400">{videoGenProgress}%</span>
                </div>
              </div>
            )}

            {/* Success Result Panel */}
            {generatedVideoResult && !isGeneratingVideo && (
              <div className="space-y-6 animate-fade-in text-left">
                
                {/* Visual Video Container */}
                <div className="relative aspect-video bg-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                  <video
                    src={generatedVideoResult.videoUrl}
                    poster={generatedVideoResult.thumbnailUrl}
                    controls
                    loop
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4 bg-indigo-600 text-white font-extrabold text-[9px] px-2 py-0.5 rounded-full border border-indigo-400/30 flex items-center gap-1 uppercase tracking-wider">
                    <Check className="w-3 h-3" />
                    <span>AI Compiled</span>
                  </div>
                </div>

                {/* Video Info Details */}
                <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-5 space-y-4">
                  <div className="space-y-1.5">
                    <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wide border border-indigo-500/20">
                      Auto-Generated Metadata Package
                    </span>
                    <h3 className="text-base font-black text-white">{generatedVideoResult.title}</h3>
                    <p className="text-xs text-zinc-400 leading-relaxed whitespace-pre-line">{generatedVideoResult.description}</p>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {generatedVideoResult.tags.map((tag, idx) => (
                      <span key={idx} className="text-[10px] bg-[#050505] border border-white/10 text-zinc-400 px-2 py-1 rounded-md font-mono">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {/* Director Logs / Script Directives */}
                  <div className="border-t border-white/5 pt-4">
                    <h5 className="text-xs font-bold text-zinc-300 flex items-center gap-1.5 mb-2">
                      <FileText className="w-3.5 h-3.5 text-indigo-400" />
                      Director Script & AI Synthesis Logs
                    </h5>
                    <div className="bg-[#050505] border border-white/5 rounded-xl p-3.5 text-[10px] text-zinc-400 font-mono leading-relaxed max-h-[140px] overflow-y-auto whitespace-pre-line">
                      {generatedVideoResult.script}
                    </div>
                  </div>

                  {/* Publish loop CTA */}
                  <div className="border-t border-white/5 pt-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-zinc-300">Ready to Broadcast?</p>
                      <p className="text-[10px] text-zinc-500">Publish to your channel and let viewers comment!</p>
                    </div>

                    <button
                      onClick={handlePublishGeneratedVideo}
                      disabled={isPublishingGenVideo || hasPublishedGenVideo}
                      className={`flex items-center gap-1.5 text-xs font-extrabold px-5 py-2.5 rounded-xl transition ${
                        hasPublishedGenVideo
                          ? "bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 cursor-default"
                          : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg cursor-pointer"
                      }`}
                    >
                      {isPublishingGenVideo ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Deploying Loop...</span>
                        </>
                      ) : hasPublishedGenVideo ? (
                        <>
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Published!</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-3.5 h-3.5" />
                          <span>Publish to Channel</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

              </div>
            )}

          </div>

        </div>
      )}

      {/* --- TAB 2: AI VIDEO EDITOR VIEW --- */}
      {activeTab === "edit" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Controls Panel */}
          <div className="lg:col-span-5 bg-[#0a0a0a] border border-white/5 p-5 rounded-2xl space-y-6 shadow-2xl">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm uppercase tracking-wider">
              <Sliders className="w-4 h-4" />
              <span>AI Command Settings</span>
            </div>

            <form onSubmit={handleEditVideoSubmit} className="space-y-4">
              {/* Select Video */}
              <div className="space-y-2">
                <label className="text-[11px] font-extrabold uppercase text-zinc-500 tracking-wider">
                  Select Video to Edit
                </label>
                <select
                  required
                  value={selectedVideoId}
                  onChange={(e) => setSelectedVideoId(e.target.value)}
                  className="w-full bg-[#050505] border border-white/10 rounded-lg p-3 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="">-- Choose from feed library --</option>
                  {videos.map((vid) => (
                    <option key={vid.id} value={vid.id}>
                      {vid.title} ({vid.duration})
                    </option>
                  ))}
                </select>
              </div>

              {/* Editing Prompt */}
              <div className="space-y-2">
                <label className="text-[11px] font-extrabold uppercase text-zinc-500 tracking-wider">
                  What should the AI edit?
                </label>
                <textarea
                  placeholder="e.g. 'Color grade to look like a vintage 70s movie, auto generate energetic caption tracks, and lay down lo-fi background beats'"
                  value={editPrompt}
                  onChange={(e) => setEditPrompt(e.target.value)}
                  rows={3}
                  className="w-full bg-[#050505] border border-white/10 rounded-lg p-3 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition resize-none"
                />
              </div>

              {/* Style preset */}
              <div className="space-y-2">
                <label className="text-[11px] font-extrabold uppercase text-zinc-500 tracking-wider">
                  Color Grading & Audio Presets
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "vintage", label: "Vintage 1970s" },
                    { id: "cyberpunk", label: "Cyberpunk Saturation" },
                    { id: "cinematic", label: "Cinematic Cinema" },
                    { id: "lofi", label: "Lo-Fi Beats Static" }
                  ].map((preset) => (
                    <button
                      type="button"
                      key={preset.id}
                      onClick={() => setEditPreset(preset.id)}
                      className={`px-2.5 py-2 text-xs font-semibold rounded-lg border text-center transition cursor-pointer ${
                        editPreset === preset.id
                          ? "bg-indigo-600/10 border-indigo-500 text-indigo-400 font-bold"
                          : "bg-white/3 border-white/5 text-zinc-400 hover:text-white"
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Auto Captions Toggle */}
              <div className="flex items-center justify-between p-2.5 bg-white/3 rounded-xl border border-white/5">
                <div className="text-left">
                  <p className="text-xs font-bold text-zinc-300">Generate AI Captions</p>
                  <p className="text-[9px] text-zinc-500">Transcribes & syncs subtitles to frame times</p>
                </div>
                <input
                  type="checkbox"
                  checked={includeCaptions}
                  onChange={(e) => setIncludeCaptions(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 border-white/10 bg-zinc-950 rounded focus:ring-indigo-500 focus:ring-opacity-25 accent-indigo-600 cursor-pointer"
                />
              </div>

              {/* Submit Edit */}
              <button
                type="submit"
                disabled={isEditingVideo || !selectedVideoId}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs py-3 rounded-xl shadow-[0_4px_15px_rgba(79,70,229,0.35)] transition cursor-pointer"
              >
                {isEditingVideo ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Processing AI Timeline ({editProgress}%)</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4 text-amber-300 animate-pulse" />
                    <span>Process AI Edits</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Results/Editor Screen Column */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Empty state */}
            {!isEditingVideo && !editedVideoResult && (
              <div className="border border-dashed border-white/5 bg-white/2 rounded-2xl py-20 px-6 text-center space-y-3 flex flex-col items-center justify-center h-full min-h-[400px]">
                <Sliders className="w-10 h-10 text-zinc-600" />
                <h4 className="font-extrabold text-zinc-300">AI Non-Linear Editor</h4>
                <p className="text-xs text-zinc-500 max-w-sm leading-relaxed">
                  Select a video from your channel on the left, add editing prompts, and process. The editor will apply gorgeous CSS cinematic styling filters, overlay generative music, and automatically overlay synchronized transcription subtitles!
                </p>
              </div>
            )}

            {/* Editing Loader */}
            {isEditingVideo && (
              <div className="border border-white/5 bg-[#0a0a0a] rounded-2xl p-8 flex flex-col items-center justify-center text-center space-y-6 h-full min-h-[400px]">
                <div className="relative w-20 h-20 flex items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-4 border-indigo-500/10 border-t-indigo-500 animate-spin"></div>
                  <Wand2 className="w-8 h-8 text-indigo-400 animate-pulse" />
                </div>
                <div className="space-y-2 w-full max-w-md">
                  <h4 className="font-extrabold text-zinc-200">Processing Timeline Layers</h4>
                  <p className="text-xs text-zinc-500 animate-pulse">Running color grading pipeline & transcription models...</p>
                  
                  {/* Progress bar */}
                  <div className="w-full bg-zinc-900 rounded-full h-2 overflow-hidden border border-white/5">
                    <div 
                      className="bg-indigo-500 h-full transition-all duration-300"
                      style={{ width: `${editProgress}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-bold font-mono text-indigo-400">{editProgress}%</span>
                </div>
              </div>
            )}

            {/* Edited Video Result Viewport */}
            {editedVideoResult && !isEditingVideo && (
              <div className="space-y-6 animate-fade-in text-left">
                
                {/* Visual Video container with Live CSS filters applied! */}
                <div className="relative aspect-video bg-black rounded-2xl overflow-hidden border border-indigo-500/25 shadow-2xl">
                  
                  {/* Applied HTML video tag with CSS dynamic grading filter class! */}
                  <video
                    ref={editVideoRef}
                    src={editedVideoResult.originalVideo.videoUrl}
                    poster={editedVideoResult.originalVideo.thumbnailUrl}
                    controls
                    loop
                    onTimeUpdate={() => {
                      if (editVideoRef.current) {
                        setEditCurrentTime(editVideoRef.current.currentTime);
                      }
                    }}
                    className={`w-full h-full object-cover transition-all duration-500 ${editedVideoResult.filterClass}`}
                  />

                  {/* AI Subtitle Overlay */}
                  {includeCaptions && activeCaption && (
                    <div className="absolute bottom-12 left-1/2 -translate-x-1/2 bg-black/85 backdrop-blur-md px-4 py-2 rounded-xl text-xs sm:text-sm font-black text-amber-300 tracking-wide shadow-2xl text-center max-w-[85%] border border-white/5 animate-fade-in uppercase">
                      {activeCaption}
                    </div>
                  )}

                  {/* Settings / Overlay indicator */}
                  <div className="absolute top-4 right-4 bg-indigo-600 text-white text-[9px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Edited View: {editPreset}</span>
                  </div>
                </div>

                {/* Subtitle list timeline */}
                <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-5 space-y-4">
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1">
                      <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wide border border-indigo-500/20">
                        AI Timeline Compilation
                      </span>
                      <h4 className="text-base font-black text-white">{editedVideoResult.title}</h4>
                      <p className="text-xs text-zinc-400 leading-relaxed">{editedVideoResult.description}</p>
                    </div>
                  </div>

                  {/* Audio Overlays */}
                  <div className="bg-white/3 border border-white/5 rounded-xl p-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <Volume2 className="w-4 h-4 text-indigo-400 animate-pulse" />
                      <div>
                        <p className="font-bold text-zinc-300">Generative soundtrack: "{editedVideoResult.soundTrackName}"</p>
                        <p className="text-[10px] text-zinc-500">Synthesized and mixed down to core tracks</p>
                      </div>
                    </div>
                    <span className="text-[10px] bg-indigo-500/10 text-indigo-400 border border-indigo-950 px-2 py-0.5 rounded font-bold uppercase">
                      Active
                    </span>
                  </div>

                  {/* Captions timeline track list */}
                  {includeCaptions && editedVideoResult.captions.length > 0 && (
                    <div className="space-y-2">
                      <p className="text-[10px] font-extrabold uppercase text-zinc-500 tracking-wider">
                        Synchronized Caption Sequences
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[140px] overflow-y-auto pr-1">
                        {editedVideoResult.captions.map((cap, idx) => (
                          <div 
                            key={idx} 
                            onClick={() => {
                              if (editVideoRef.current) {
                                editVideoRef.current.currentTime = cap.time;
                                editVideoRef.current.play();
                              }
                            }}
                            className={`p-2 rounded-lg border text-left cursor-pointer transition duration-150 ${
                              activeCaption === cap.text 
                                ? "bg-indigo-600/15 border-indigo-500 text-indigo-400 font-bold" 
                                : "bg-[#050505] border-white/5 hover:border-white/10 text-zinc-400"
                            }`}
                          >
                            <span className="text-[9px] font-mono text-zinc-500 mr-2">
                              {Math.floor(cap.time / 60)}:{(cap.time % 60).toString().padStart(2, "0")}
                            </span>
                            <span className="text-[11px] font-medium">{cap.text}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Technical Edit logs */}
                  <div className="border-t border-white/5 pt-4">
                    <h5 className="text-xs font-bold text-zinc-300 flex items-center gap-1.5 mb-2">
                      <Settings className="w-3.5 h-3.5 text-indigo-400" />
                      AI Color Grading & Sound Engineering Logs
                    </h5>
                    <div className="bg-[#050505] border border-white/5 rounded-xl p-3.5 text-[10px] text-zinc-500 font-mono leading-relaxed space-y-1 max-h-[120px] overflow-y-auto">
                      {editedVideoResult.logs.map((log, idx) => (
                        <p key={idx}>🎬 [AI Engine] {log}</p>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            )}

          </div>

        </div>
      )}

      {/* --- TAB 3: THUMBNAIL MAKER VIEW --- */}
      {activeTab === "thumbnail" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Controls Column */}
          <div className="lg:col-span-5 bg-[#0a0a0a] border border-white/5 p-5 rounded-2xl space-y-6 shadow-2xl">
            <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm uppercase tracking-wider">
              <ImageIcon className="w-4 h-4" />
              <span>Thumbnail Specifications</span>
            </div>

            <form onSubmit={handleGenerateImageSubmit} className="space-y-4">
              {/* Image Concept Prompt */}
              <div className="space-y-2">
                <label className="text-[11px] font-extrabold uppercase text-zinc-500 tracking-wider">
                  Illustration Concept / Subject
                </label>
                <textarea
                  required
                  placeholder="Describe the main visual subject (e.g. 'Futuristic modular synth setup glowing with violet lights')"
                  value={imgPrompt}
                  onChange={(e) => setImgPrompt(e.target.value)}
                  rows={3}
                  className="w-full bg-[#050505] border border-white/10 rounded-lg p-3 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition resize-none"
                />
              </div>

              {/* Text overlay headline */}
              <div className="space-y-2">
                <label className="text-[11px] font-extrabold uppercase text-zinc-500 tracking-wider">
                  Text Overlay Headline (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g. 'MODULAR MASTERCLASS', 'CODE SHADERS'"
                  value={imgHeadline}
                  onChange={(e) => setImgHeadline(e.target.value)}
                  className="w-full bg-[#050505] border border-white/10 rounded-lg p-2.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
                />
              </div>

              {/* Styles and Aspect Ratio */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[11px] font-extrabold uppercase text-zinc-500 tracking-wider">
                    Thumbnail Style
                  </label>
                  <select
                    value={imgStyle}
                    onChange={(e) => setImgStyle(e.target.value)}
                    className="w-full bg-[#050505] border border-white/10 rounded-lg p-2.5 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="minimalism">Minimalist Bento</option>
                    <option value="dramatic">Dramatic Contrast</option>
                    <option value="illustration">3D Graphic</option>
                    <option value="pop">Neon Cyber Pop</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] font-extrabold uppercase text-zinc-500 tracking-wider">
                    Image Aspect Ratio
                  </label>
                  <select
                    value={imgAspect}
                    onChange={(e) => setImgAspect(e.target.value)}
                    className="w-full bg-[#050505] border border-white/10 rounded-lg p-2.5 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="16:9">16:9 YouTube Wide</option>
                    <option value="1:1">1:1 Instagram Square</option>
                  </select>
                </div>
              </div>

              {/* Generate Image button */}
              <button
                type="submit"
                disabled={isGeneratingImage || !imgPrompt.trim()}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs py-3 rounded-xl shadow-[0_4px_15px_rgba(79,70,229,0.35)] transition cursor-pointer"
              >
                {isGeneratingImage ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Rendering Canvas Elements...</span>
                  </>
                ) : (
                  <>
                    <Wand2 className="w-4 h-4 text-amber-300 animate-pulse" />
                    <span>Generate Thumbnail</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Results/Rendering Column */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Empty state */}
            {!isGeneratingImage && !imageResult && (
              <div className="border border-dashed border-white/5 bg-white/2 rounded-2xl py-20 px-6 text-center space-y-3 flex flex-col items-center justify-center h-full min-h-[400px]">
                <ImageIcon className="w-10 h-10 text-zinc-600" />
                <h4 className="font-extrabold text-zinc-300">Generative Thumbnail Canvas</h4>
                <p className="text-xs text-zinc-500 max-w-sm leading-relaxed">
                  Provide descriptive prompts, specify headline title overlays, and compile! Gemini will build a custom cover, coordinate beautiful fonts and gradients, and output a high-fidelity image ready for use.
                </p>
              </div>
            )}

            {/* Image Loading State */}
            {isGeneratingImage && (
              <div className="border border-white/5 bg-[#0a0a0a] rounded-2xl p-8 flex flex-col items-center justify-center text-center space-y-4 h-full min-h-[400px]">
                <Loader2 className="w-10 h-10 animate-spin text-indigo-400" />
                <h4 className="font-extrabold text-zinc-300">Synthesizing Visual Layout</h4>
                <p className="text-xs text-zinc-500 animate-pulse">Running nano banana diffusion and font mapping...</p>
              </div>
            )}

            {/* Finished Image Cover Result */}
            {imageResult && !isGeneratingImage && (
              <div className="space-y-6 animate-fade-in text-left">
                
                {/* Simulated high-fidelity card overlay using Canvas concepts or styled absolute layers! */}
                <div 
                  className={`relative ${
                    imgAspect === "16:9" ? "aspect-video" : "aspect-square"
                  } w-full rounded-2xl overflow-hidden border border-white/10 shadow-2xl flex flex-col justify-end p-6 sm:p-10`}
                  style={{
                    fontFamily: imageResult.styleConfig.fontFamily
                  }}
                >
                  
                  {/* Background absolute Image */}
                  <img
                    src={imageResult.url}
                    alt="AI Generated Background"
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover z-0 select-none pointer-events-none"
                  />

                  {/* Gradient Overlay Layer */}
                  <div 
                    className="absolute inset-0 bg-gradient-to-t via-black/35 to-black/10 z-10"
                    style={{
                      background: `linear-gradient(to top, ${imageResult.styleConfig.bgColor} 0%, rgba(0,0,0,0.4) 40%, rgba(0,0,0,0.1) 100%)`
                    }}
                  ></div>

                  {/* Headline Overlay Graphics */}
                  {imageResult.headlineText && (
                    <div className="relative z-20 space-y-3 text-left">
                      {/* Badge category tag */}
                      <span 
                        className="inline-block text-[8px] sm:text-[10px] font-black px-2.5 py-1 rounded-md uppercase tracking-widest text-white border border-white/10 shadow-md"
                        style={{ backgroundColor: imageResult.styleConfig.badgeColor }}
                      >
                        {imgStyle.toUpperCase()}
                      </span>
                      
                      {/* Main Big Headline */}
                      <h2 
                        className="text-xl sm:text-4xl font-extrabold uppercase tracking-tight leading-none text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.85)] max-w-lg"
                        style={{ color: imageResult.styleConfig.textColor }}
                      >
                        {imageResult.headlineText}
                      </h2>
                    </div>
                  )}

                  {/* Floating brand icon watermark */}
                  <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-full text-[9px] font-bold text-white border border-white/5 flex items-center gap-1 z-20">
                    <Sparkles className="w-3 h-3 text-indigo-400" />
                    <span>Gemini Creative</span>
                  </div>

                </div>

                {/* Cover Details Panel */}
                <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-5 space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wide border border-indigo-500/20">
                        Visual Specification Map
                      </span>
                      {imageResult.isFallback && (
                        <span className="text-[9px] bg-amber-500/15 text-amber-400 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wide border border-amber-500/20 animate-pulse">
                          Aesthetic Engine Fallback
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      This cover illustration was generated by analyzing the prompt details. {imageResult.isFallback ? "A fallback visual mapping with typography layering was compiled to bypass paid API limits." : "Direct image generation via nano banana image diffusion is configured."}
                    </p>
                  </div>

                  {/* Keywords mapped */}
                  <div className="space-y-1.5">
                    <p className="text-[10px] font-extrabold uppercase text-zinc-500 tracking-wider">Visual Semantics Mapped</p>
                    <div className="flex flex-wrap gap-1.5">
                      {imageResult.keywords.map((kw, idx) => (
                        <span key={idx} className="text-[10px] bg-zinc-900 border border-white/5 text-zinc-400 px-2.5 py-1 rounded-full font-bold">
                          {kw}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Download button mockup */}
                  <div className="border-t border-white/5 pt-4 flex gap-3">
                    <button
                      onClick={() => alert("Simulating download: File compiled as high-quality PNG. saved as thumbnail.png!")}
                      className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs py-2.5 rounded-xl shadow-lg transition cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download PNG Cover</span>
                    </button>
                    <button
                      onClick={() => {
                        // Apply this image to user profile banner or a video
                        alert("Thumbnail applied to your broadcast library successfully!");
                      }}
                      className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-white/5 rounded-xl font-bold text-xs transition cursor-pointer"
                    >
                      Apply Cover to Stream
                    </button>
                  </div>
                </div>

              </div>
            )}

          </div>

        </div>
      )}

      {/* --- TAB 4: CREATOR ANALYTICS VIEW --- */}
      {activeTab === "analytics" && (
        <CreatorAnalytics
          videos={videos}
          shorts={shorts}
          userChannel={userChannel}
        />
      )}

    </div>
  );
}
