/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { CheckCircle, Play, Eye } from "lucide-react";
import { Video } from "../types";

interface VideoCardProps {
  key?: string;
  video: Video;
  onWatch: (video: Video) => void;
  onNavigateToChannel: (channelId: string) => void;
}

export default function VideoCard({ 
  video, 
  onWatch,
  onNavigateToChannel 
}: VideoCardProps) {
  
  // Format long views numbers beautifully
  const formatViews = (views: number) => {
    if (views >= 1000000) {
      return (views / 1000000).toFixed(1) + "M";
    }
    if (views >= 1000) {
      return (views / 1000).toFixed(0) + "K";
    }
    return views.toString();
  };

  return (
    <article 
      onClick={() => onWatch(video)}
      className="group bg-[#0c0c0c] rounded-xl overflow-hidden border border-white/5 hover:border-indigo-500/30 transition-all duration-300 cursor-pointer shadow-[0_8px_30px_rgba(0,0,0,0.4)] hover:shadow-[0_0_25px_rgba(99,102,241,0.15)] animate-fade-in"
    >
      {/* Thumbnail Container */}
      <div className="relative aspect-video w-full overflow-hidden bg-zinc-950">
        <img 
          src={video.thumbnailUrl} 
          alt={video.title} 
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
        />
        
        {/* Play Icon on Hover overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300">
          <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center text-white shadow-xl shadow-indigo-900/40 transform scale-75 group-hover:scale-100 transition-transform duration-300">
            <Play className="w-5 h-5 fill-current ml-0.5" />
          </div>
        </div>

        {/* Video duration tag */}
        <span className="absolute bottom-2.5 right-2.5 bg-black/80 backdrop-blur text-white text-[10px] font-bold font-mono px-1.5 py-0.5 rounded tracking-wide border border-white/5">
          {video.duration}
        </span>
      </div>

      {/* Details Section */}
      <div className="p-4 flex gap-3">
        {/* Creator Avatar (clickable to go to channel) */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onNavigateToChannel(video.creatorId);
          }}
          className="w-9 h-9 rounded-full bg-zinc-900 border border-white/10 hover:border-indigo-500/50 flex-shrink-0 flex items-center justify-center text-xs font-black uppercase text-zinc-200 transition duration-150 cursor-pointer"
        >
          {video.creatorAvatar}
        </button>

        {/* Video Titles and stats */}
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-bold text-zinc-100 leading-snug group-hover:text-indigo-400 transition-colors duration-200 line-clamp-2" title={video.title}>
            {video.title}
          </h3>
          
          <button
            onClick={(e) => {
              e.stopPropagation();
              onNavigateToChannel(video.creatorId);
            }}
            className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium hover:text-indigo-400 transition duration-150 mt-1 cursor-pointer"
          >
            <span className="truncate">{video.creatorName}</span>
            {video.creatorVerified && (
              <CheckCircle className="w-3.5 h-3.5 text-indigo-500 fill-indigo-500/10 flex-shrink-0" />
            )}
          </button>

          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 font-medium mt-1">
            <span className="flex items-center gap-0.5">
              <Eye className="w-3.5 h-3.5 text-zinc-600" />
              {formatViews(video.views)} views
            </span>
            <span>•</span>
            <span>{video.createdAt}</span>
          </div>

          {/* Tags preview (first 2 tags) */}
          <div className="flex flex-wrap gap-1 mt-2.5">
            {video.tags.slice(0, 2).map((tag, idx) => (
              <span 
                key={idx} 
                className="text-[9px] font-bold uppercase tracking-wider bg-white/5 text-zinc-400 px-1.5 py-0.5 rounded border border-white/5"
              >
                #{tag}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
