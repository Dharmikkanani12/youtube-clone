/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import VideoCard from "./VideoCard";
import { Video } from "../types";
import { Compass, Sparkles } from "lucide-react";

interface VideoGridProps {
  key?: string;
  videos: Video[];
  onWatch: (video: Video) => void;
  onNavigateToChannel: (channelId: string) => void;
  searchQuery: string;
  onRefreshRecommendations?: () => void;
}

export default function VideoGrid({
  videos,
  onWatch,
  onNavigateToChannel,
  searchQuery,
  onRefreshRecommendations
}: VideoGridProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");

  const categories = ["All", "Design", "Technology", "Gaming", "Cooking", "Music", "Travel", "Podcasts"];

  // Filter videos based on category AND search query
  const filteredVideos = videos.filter((video) => {
    const matchesCategory = selectedCategory === "All" || video.category.toLowerCase() === selectedCategory.toLowerCase();
    
    const matchesSearch = searchQuery.trim() === "" || 
      video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.creatorName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase())) ||
      video.description.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Topics Header Slider */}
      <div className="flex items-center justify-between border-b border-slate-800/60 pb-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 space-x-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-200 whitespace-nowrap cursor-pointer border ${
                selectedCategory === cat
                  ? "bg-rose-600 border-rose-500 text-white shadow-md shadow-rose-950/20"
                  : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {onRefreshRecommendations && (
          <button
            onClick={onRefreshRecommendations}
            className="hidden md:flex items-center gap-1.5 text-xs font-bold text-rose-400 hover:text-rose-300 cursor-pointer bg-[#151220] border border-rose-950/30 px-3 py-1.5 rounded-lg transition duration-200"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Refresh Feed
          </button>
        )}
      </div>

      {/* Grid rendering */}
      {filteredVideos.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center glass-panel rounded-2xl p-8 max-w-lg mx-auto">
          <Compass className="w-12 h-12 text-rose-500 animate-pulse mb-4" />
          <h3 className="text-lg font-extrabold text-slate-100">No matching broadcasts</h3>
          <p className="text-xs text-slate-400 max-w-sm mt-2 leading-relaxed">
            We couldn't find any videos matching your search parameters or category filter. Try refining your keywords or uploading a new creation!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredVideos.map((video) => (
            <VideoCard
              key={video.id}
              video={video}
              onWatch={onWatch}
              onNavigateToChannel={onNavigateToChannel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
