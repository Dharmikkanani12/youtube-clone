/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import {
  Sparkles,
  Brain,
  Flame,
  Coffee,
  Play,
  Clock,
  ThumbsUp,
  RefreshCw,
  Info,
  ChevronRight,
  ArrowRight,
  Music,
  Heart,
  Eye
} from "lucide-react";
import { Video as VideoType } from "../types";

interface MoodPlaylist {
  id: string;
  name: string;
  description: string;
  videoIds: string[];
}

interface MoodPlaylistsProps {
  likedVideoIds: string[];
  savedVideoIds: string[];
  videos: VideoType[];
  onWatchVideo: (video: VideoType) => void;
  triggerToast: (msg: string) => void;
}

export default function MoodPlaylists({
  likedVideoIds,
  savedVideoIds,
  videos,
  onWatchVideo,
  triggerToast
}: MoodPlaylistsProps) {
  const [playlists, setPlaylists] = useState<MoodPlaylist[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [expandedPlaylistId, setExpandedPlaylistId] = useState<string | null>(null);

  // Combine unique liked & saved videos to analyze
  const targetVideos = useMemo(() => {
    const uniqueIds = Array.from(new Set([...likedVideoIds, ...savedVideoIds]));
    return videos.filter((v) => uniqueIds.includes(v.id));
  }, [likedVideoIds, savedVideoIds, videos]);

  // Load from cache on mount
  useEffect(() => {
    const cached = localStorage.getItem("ai_mood_playlists");
    if (cached) {
      try {
        setPlaylists(JSON.parse(cached));
      } catch (e) {
        console.error("Failed to parse cached mood playlists:", e);
      }
    }
  }, []);

  // Sync loading steps during AI curation for beautiful UX
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isLoading) {
      timer = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % 4);
      }, 900);
    } else {
      setLoadingStep(0);
    }
    return () => clearInterval(timer);
  }, [isLoading]);

  const loadingMessages = [
    "Scanning library text structures...",
    "Clustering semantic video features with Gemini...",
    "Drafting atmospheric visual themes...",
    "Deploying personalized audio lounges..."
  ];

  const handleCurate = async () => {
    if (targetVideos.length === 0) {
      triggerToast("Add liked or saved videos to your library first! 🎵");
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch("/api/ai/curate-playlists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videos: targetVideos })
      });

      if (!response.ok) {
        throw new Error("Failed to curate playlists");
      }

      const data = await response.json();
      const generatedPlaylists: MoodPlaylist[] = data.playlists || [];

      setPlaylists(generatedPlaylists);
      localStorage.setItem("ai_mood_playlists", JSON.stringify(generatedPlaylists));
      
      if (generatedPlaylists.length > 0) {
        setExpandedPlaylistId(generatedPlaylists[0].id);
        triggerToast("AI Mood Playlists curated and saved! 🎧");
      } else {
        triggerToast("Could not cluster those videos. Try liking more!");
      }
    } catch (err) {
      console.error(err);
      triggerToast("Failed to curate playlists. Please check your connection.");
    } finally {
      setIsLoading(false);
    }
  };

  const getMoodIcon = (id: string) => {
    switch (id.toLowerCase()) {
      case "focus":
        return <Brain className="w-5 h-5 text-indigo-400" />;
      case "workout":
        return <Flame className="w-5 h-5 text-rose-400 animate-pulse" />;
      case "chill":
        return <Coffee className="w-5 h-5 text-amber-400" />;
      default:
        return <Music className="w-5 h-5 text-purple-400" />;
    }
  };

  const getMoodColor = (id: string) => {
    switch (id.toLowerCase()) {
      case "focus":
        return "border-indigo-500/20 hover:border-indigo-500/40 bg-indigo-950/5";
      case "workout":
        return "border-rose-500/20 hover:border-rose-500/40 bg-rose-950/5";
      case "chill":
        return "border-amber-500/20 hover:border-amber-500/40 bg-amber-950/5";
      default:
        return "border-zinc-800 hover:border-zinc-700 bg-zinc-950/20";
    }
  };

  return (
    <div className="bg-[#050505] border border-white/5 p-5 rounded-2xl shadow-2xl space-y-6 text-left">
      
      {/* Intro info bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div className="space-y-1">
          <h3 className="text-sm font-black text-white flex items-center gap-1.5 uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            AI Auto-Curated Mood Playlists
          </h3>
          <p className="text-xs text-zinc-400 leading-relaxed max-w-xl">
            Let Gemini analyze your saved or liked titles to automatically cluster them into personalized focus, workout, or chill lounges.
          </p>
        </div>

        <button
          onClick={handleCurate}
          disabled={isLoading || targetVideos.length === 0}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-indigo-600/10"
        >
          {isLoading ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Analyzing...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>{playlists.length > 0 ? "Re-Curate Library" : "Curate My Library"}</span>
            </>
          )}
        </button>
      </div>

      {/* Target state helper / Empty alerts */}
      {targetVideos.length === 0 && (
        <div className="p-8 text-center bg-[#08080c] border border-dashed border-white/5 rounded-xl space-y-2">
          <Info className="w-8 h-8 text-indigo-400/50 mx-auto" />
          <h4 className="text-xs font-bold text-zinc-300 uppercase tracking-wider">Your Library is Calm</h4>
          <p className="text-[11px] text-zinc-500 max-w-xs mx-auto leading-normal">
            Like videos in the feed or add them to your Watch Later queue first. Then launch this module to compile custom lounges!
          </p>
        </div>
      )}

      {/* Loading overlay overlay */}
      {isLoading && (
        <div className="p-12 text-center bg-[#07070b] border border-white/5 rounded-xl space-y-4 animate-pulse">
          <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin mx-auto" />
          <div className="space-y-1">
            <p className="text-xs font-mono font-bold text-indigo-400">{loadingMessages[loadingStep]}</p>
            <p className="text-[10px] text-zinc-500">Gemini-3.5-Flash text parsing active</p>
          </div>
        </div>
      )}

      {/* Playlists cards list */}
      {!isLoading && playlists.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {playlists.map((playlist) => {
            const isExpanded = expandedPlaylistId === playlist.id;
            const plistVideos = videos.filter((v) => playlist.videoIds.includes(v.id));

            return (
              <div
                key={playlist.id}
                onClick={() => setExpandedPlaylistId(playlist.id)}
                className={`border p-4 rounded-xl cursor-pointer transition-all duration-200 text-left flex flex-col justify-between ${getMoodColor(
                  playlist.id
                )} ${isExpanded ? "ring-1 ring-indigo-500/50 scale-[1.01]" : ""}`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="p-2 rounded-lg bg-zinc-900/80 border border-white/5">
                      {getMoodIcon(playlist.id)}
                    </span>
                    <span className="text-[10px] font-mono text-zinc-500 font-extrabold uppercase">
                      {playlist.videoIds.length} {playlist.videoIds.length === 1 ? "Video" : "Videos"}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-white leading-tight">{playlist.name}</h4>
                    <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed line-clamp-2">
                      {playlist.description}
                    </p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-bold">
                  <span className="text-indigo-400 flex items-center gap-1">
                    View tracklist <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-zinc-500 font-mono text-[10px] uppercase">{playlist.id}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Expanded Playlist Tracklist View */}
      {!isLoading && expandedPlaylistId && playlists.length > 0 && (
        <div className="bg-[#08080c] border border-white/5 p-4 rounded-xl space-y-4 animate-fade-in text-left">
          {(() => {
            const selectedPlaylist = playlists.find((p) => p.id === expandedPlaylistId);
            if (!selectedPlaylist) return null;
            const playlistVideos = videos.filter((v) => selectedPlaylist.videoIds.includes(v.id));

            return (
              <>
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 bg-zinc-950 rounded-md border border-white/5">
                      {getMoodIcon(selectedPlaylist.id)}
                    </span>
                    <div>
                      <h4 className="text-xs font-black text-zinc-400 uppercase tracking-wider font-mono">
                        Inside Curated Lounge
                      </h4>
                      <h3 className="text-sm font-black text-white">{selectedPlaylist.name}</h3>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full font-bold uppercase">
                    {playlistVideos.length} Tracks Sorted
                  </span>
                </div>

                {playlistVideos.length === 0 ? (
                  <p className="text-xs text-zinc-500 italic p-4">This curated playlist does not contain any videos in your current library.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {playlistVideos.map((video) => (
                      <div
                        key={video.id}
                        onClick={() => onWatchVideo(video)}
                        className="flex gap-3 bg-[#0c0c12] border border-white/5 p-2 rounded-lg hover:border-indigo-500/30 transition-all duration-200 group cursor-pointer text-left relative overflow-hidden"
                      >
                        {/* Thumbnail overlay */}
                        <div className="w-24 h-16 rounded-md bg-zinc-900 overflow-hidden relative shrink-0">
                          <img
                            src={video.thumbnailUrl}
                            alt={video.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            referrerPolicy="no-referrer"
                          />
                          <span className="absolute bottom-1 right-1 bg-black/80 px-1 py-0.5 rounded text-[8px] font-mono font-bold text-white">
                            {video.duration}
                          </span>
                        </div>

                        {/* Title details */}
                        <div className="flex flex-col justify-between min-w-0">
                          <div className="space-y-0.5">
                            <h5 className="text-xs font-extrabold text-white group-hover:text-indigo-400 transition-colors line-clamp-1">
                              {video.title}
                            </h5>
                            <p className="text-[10px] text-zinc-400 font-mono truncate">{video.creatorName}</p>
                          </div>
                          
                          <div className="flex items-center gap-3 text-[9px] font-mono text-zinc-500">
                            <span className="flex items-center gap-0.5">
                              <Eye className="w-3 h-3 text-zinc-500" /> {video.views?.toLocaleString()}
                            </span>
                            <span className="flex items-center gap-0.5">
                              <ThumbsUp className="w-2.5 h-2.5 text-zinc-500" /> {video.likes?.toLocaleString()}
                            </span>
                          </div>
                        </div>

                        {/* Slide-in play indicator */}
                        <div className="absolute right-2 bottom-2 bg-indigo-600 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-200 transform translate-y-1 group-hover:translate-y-0">
                          <Play className="w-3 h-3 text-white fill-white" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}

    </div>
  );
}
