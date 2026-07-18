/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  CheckCircle, 
  Tv, 
  Info, 
  Settings2, 
  Check, 
  Grid, 
  BookOpen, 
  Edit,
  Camera,
  Play
} from "lucide-react";
import { Video, Channel } from "../types";
import VideoCard from "./VideoCard";

interface ChannelProfileProps {
  channel: Channel;
  videos: Video[];
  isSubscribed: boolean;
  onToggleSubscribe: () => void;
  onUpdateChannelDetails?: (name: string, bio: string, banner: string) => void;
  onWatchVideo: (video: Video) => void;
}

export default function ChannelProfile({
  channel,
  videos,
  isSubscribed,
  onToggleSubscribe,
  onUpdateChannelDetails,
  onWatchVideo
}: ChannelProfileProps) {
  const [activeTab, setActiveTab] = useState("videos");
  
  // Customize States
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(channel.name);
  const [editBio, setEditBio] = useState(channel.description);
  const [editBanner, setEditBanner] = useState(channel.banner);

  const creatorVideos = videos.filter(v => v.creatorId === channel.id);

  // Pre-configured aesthetic banners
  const bannerPresets = [
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80", // Synth wave mesh
    "https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=1200&q=80", // Red/purple gradient
    "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1200&q=80", // Cozy library
    "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1200&q=80"  // Retro art splash
  ];

  const handleSaveDetails = () => {
    if (!editName.trim()) {
      alert("Channel name cannot be empty.");
      return;
    }
    if (onUpdateChannelDetails) {
      onUpdateChannelDetails(editName.trim(), editBio, editBanner);
    }
    setIsEditing(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Immersive channel banner */}
      <div className="relative h-44 sm:h-52 w-full rounded-2xl overflow-hidden bg-zinc-950 border border-white/5">
        <img 
          src={editBanner} 
          alt="channel banner" 
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/35 to-black/30"></div>

        {/* Edit banner overlay (only if customizable) */}
        {channel.id === "user_channel" && (
          <button
            onClick={() => setIsEditing(true)}
            className="absolute top-4 right-4 bg-black/70 hover:bg-black/90 text-white font-bold text-xs px-3.5 py-1.5 rounded-full flex items-center gap-1.5 transition cursor-pointer border border-white/10"
          >
            <Camera className="w-3.5 h-3.5 text-indigo-400" />
            <span>Customize Studio Design</span>
          </button>
        )}
      </div>

      {/* Profile summary card */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 px-4">
        {/* Large Channel Avatar */}
        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 p-1 flex items-center justify-center shadow-2xl flex-shrink-0 -mt-12 sm:-mt-16 z-10 relative">
          <div className="w-full h-full rounded-full bg-[#0c0c0c] flex items-center justify-center text-2xl sm:text-3xl font-black text-zinc-100 uppercase">
            {channel.avatar}
          </div>
        </div>

        {/* Metadata Details */}
        <div className="flex-1 text-center sm:text-left space-y-2">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-center sm:justify-start">
            <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-100 flex items-center gap-2 justify-center sm:justify-start">
              {channel.name}
              {channel.verified && (
                <span title="Verified Creator">
                  <CheckCircle className="w-5 h-5 text-indigo-500 fill-indigo-500/10" />
                </span>
              )}
            </h1>
            
            {/* Custom user identifier tag */}
            <span className="text-[10px] font-extrabold tracking-wider bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full border border-indigo-950/40 w-max mx-auto sm:mx-0">
              @{channel.id === "user_channel" ? "myspace" : channel.name.toLowerCase().replace(/\s/g, "")}
            </span>
          </div>

          <p className="text-xs text-zinc-400 font-medium font-mono">
            {channel.id === "user_channel" ? "Personal Channel" : `${channel.subscribers.toLocaleString()} subscribers`} · {creatorVideos.length} broadcasts
          </p>

          <p className="text-xs text-zinc-300 max-w-xl leading-relaxed mx-auto sm:mx-0 line-clamp-2">
            {channel.description || "Welcome to my broadcast portfolio space. Explore my creations below!"}
          </p>
        </div>

        {/* Subscribe / Customizer Trigger button */}
        <div className="flex-shrink-0">
          {channel.id === "user_channel" ? (
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-zinc-300 hover:text-white font-bold text-xs px-5 py-2.5 rounded-xl transition cursor-pointer"
            >
              <Settings2 className="w-4 h-4 text-indigo-400" />
              Customize channel
            </button>
          ) : (
            <button
              onClick={onToggleSubscribe}
              className={`font-bold text-xs px-6 py-2.5 rounded-xl transition cursor-pointer shadow-lg ${
                isSubscribed
                  ? "bg-zinc-800 border border-white/10 text-zinc-300 hover:bg-zinc-700"
                  : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_4px_12px_rgba(79,70,229,0.3)]"
              }`}
            >
              {isSubscribed ? "Subscribed" : "Subscribe"}
            </button>
          )}
        </div>
      </div>

      {/* Customize Panel Drawer (if active) */}
      {isEditing && (
        <div className="bg-[#0a0a0a]/90 backdrop-blur-md border border-white/10 rounded-2xl p-5 space-y-4 text-left animate-fade-in max-w-xl">
          <h4 className="text-xs font-bold text-zinc-100 flex items-center gap-1.5 uppercase tracking-wider">
            <Edit className="w-4 h-4 text-indigo-400" />
            Edit Space Customizations
          </h4>

          <div className="space-y-3.5">
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Display Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Bio Biography</label>
              <textarea
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                rows={3}
                className="w-full bg-[#050505] border border-white/10 rounded-lg p-3 text-xs text-zinc-200 focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Space Banner Cover</label>
              <input
                type="text"
                value={editBanner}
                onChange={(e) => setEditBanner(e.target.value)}
                className="w-full bg-[#050505] border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 focus:outline-none"
              />
              <div className="flex gap-2 items-center overflow-x-auto py-1">
                <span className="text-[9px] font-bold text-zinc-500 uppercase">Presets:</span>
                {bannerPresets.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setEditBanner(preset)}
                    className="w-14 h-8 rounded overflow-hidden flex-shrink-0 border border-white/10 hover:border-indigo-500 cursor-pointer"
                  >
                    <img src={preset} alt="preset" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              onClick={() => setIsEditing(false)}
              className="px-3.5 py-1.5 border border-white/10 text-zinc-400 hover:text-white text-xs font-bold rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleSaveDetails}
              className="flex items-center gap-1 px-4 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-lg cursor-pointer transition shadow-[0_4px_12px_rgba(79,70,229,0.3)]"
            >
              <Check className="w-3.5 h-3.5" />
              Save Details
            </button>
          </div>
        </div>
      )}

      {/* Segmented control tabs */}
      <div className="flex border-b border-white/5 gap-6 px-4">
        <button
          onClick={() => setActiveTab("videos")}
          className={`pb-3 text-xs font-bold uppercase tracking-wider cursor-pointer border-b-2 transition ${
            activeTab === "videos"
              ? "border-indigo-500 text-indigo-400"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <span className="flex items-center gap-1.5">
            <Grid className="w-4 h-4" /> Videos ({creatorVideos.length})
          </span>
        </button>
        <button
          onClick={() => setActiveTab("about")}
          className={`pb-3 text-xs font-bold uppercase tracking-wider cursor-pointer border-b-2 transition ${
            activeTab === "about"
              ? "border-indigo-500 text-indigo-400"
              : "border-transparent text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <span className="flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" /> Channel Info
          </span>
        </button>
      </div>

      {/* Tab views */}
      <div className="px-4 py-2">
        {activeTab === "videos" && (
          creatorVideos.length === 0 ? (
            <div className="text-center py-16 bg-[#0a0a0a] border border-white/5 rounded-2xl max-w-sm mx-auto p-6 space-y-2">
              <Tv className="w-8 h-8 text-indigo-400/80 mx-auto animate-bounce" />
              <h5 className="font-bold text-zinc-100 text-xs uppercase">No uploads found</h5>
              <p className="text-[11px] text-zinc-400">Click Create to release your very first studio broadcast loop!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {creatorVideos.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  onWatch={onWatchVideo}
                  onNavigateToChannel={(id) => {}}
                />
              ))}
            </div>
          )
        )}

        {activeTab === "about" && (
          <div className="max-w-xl bg-[#0c0c0c] border border-white/5 rounded-2xl p-6 text-left space-y-4">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-indigo-400" />
              <h4 className="font-bold text-xs uppercase text-zinc-200 tracking-wider">Channel Biography</h4>
            </div>
            <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-wrap">
              {channel.description || "This creator hasn't loaded their Bio card yet. Join the stream and watch what moves you!"}
            </p>
            <div className="border-t border-white/5 pt-4 space-y-2">
              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Metadata stats</p>
              <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                <div>
                  <p className="text-zinc-500">Joined space</p>
                  <p className="text-zinc-300 font-semibold">July 2026</p>
                </div>
                <div>
                  <p className="text-zinc-500">Total metrics</p>
                  <p className="text-zinc-300 font-semibold">{(videos.reduce((acc, v) => v.creatorId === channel.id ? acc + v.views : acc, 0)).toLocaleString()} views</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
