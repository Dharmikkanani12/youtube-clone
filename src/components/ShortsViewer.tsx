/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { 
  Heart, 
  MessageSquare, 
  Share2, 
  ChevronUp, 
  ChevronDown, 
  Music, 
  Volume2, 
  VolumeX, 
  Sparkles,
  Bot
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { ShortVideo } from "../types";

interface ShortsViewerProps {
  shorts: ShortVideo[];
}

export default function ShortsViewer({ shorts }: ShortsViewerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [likedShorts, setLikedShorts] = useState<Record<string, boolean>>({});
  const [likesCounts, setLikesCounts] = useState<Record<string, number>>({});
  const [isMuted, setIsMuted] = useState(false);
  const [hearts, setHearts] = useState<{ id: number; x: number; y: number }[]>([]);
  const [showComments, setShowComments] = useState(false);
  const [commentInput, setCommentInput] = useState("");
  const [shortComments, setShortComments] = useState<Record<string, { author: string; text: string }[]>>({});
  
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  const activeShort = shorts[activeIndex];

  // Initialize likes and comments
  useEffect(() => {
    const initialLikes: Record<string, number> = {};
    const initialComments: Record<string, { author: string; text: string }[]> = {};
    
    shorts.forEach((s) => {
      initialLikes[s.id] = s.likes;
      initialComments[s.id] = [
        { author: "VibeCoder", text: "This loop is absolutely hypnotic! 🌊" },
        { author: "Sarah_J", text: "What track is playing in the background?" },
        { author: "TechGuru", text: "Pure aesthetic gold. Subscribing!" }
      ];
    });

    setLikesCounts(initialLikes);
    setShortComments(initialComments);
  }, [shorts]);

  // Handle playing the current video and pausing others
  useEffect(() => {
    videoRefs.current.forEach((ref, idx) => {
      if (!ref) return;
      if (idx === activeIndex) {
        ref.currentTime = 0;
        ref.play().catch(err => console.log("Short autoplay blocked:", err));
      } else {
        ref.pause();
      }
    });
  }, [activeIndex]);

  const handlePrev = () => {
    if (activeIndex > 0) {
      setActiveIndex(activeIndex - 1);
    }
  };

  const handleNext = () => {
    if (activeIndex < shorts.length - 1) {
      setActiveIndex(activeIndex + 1);
    }
  };

  const handleLike = (id: string, e: React.MouseEvent) => {
    const isCurrentlyLiked = likedShorts[id];
    setLikedShorts(prev => ({ ...prev, [id]: !isCurrentlyLiked }));
    setLikesCounts(prev => ({
      ...prev,
      [id]: isCurrentlyLiked ? prev[id] - 1 : prev[id] + 1
    }));

    // Floating heart particles
    if (!isCurrentlyLiked) {
      const rect = e.currentTarget.getBoundingClientRect();
      const newHeart = {
        id: Date.now(),
        x: rect.left + rect.width / 2 - 15,
        y: rect.top - 20
      };
      setHearts(prev => [...prev, newHeart]);
      setTimeout(() => {
        setHearts(prev => prev.filter(h => h.id !== newHeart.id));
      }, 1000);
    }
  };

  const handleAddShortComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;

    const newComment = {
      author: "Me",
      text: commentInput.trim()
    };

    setShortComments(prev => ({
      ...prev,
      [activeShort.id]: [newComment, ...(prev[activeShort.id] || [])]
    }));
    setCommentInput("");
  };

  const toggleMuteAll = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    videoRefs.current.forEach((ref) => {
      if (ref) ref.muted = nextMuted;
    });
  };

  if (!activeShort) return null;

  return (
    <div className="flex flex-col lg:flex-row items-center justify-center h-[calc(100vh-80px)] gap-6 p-4">
      
      {/* Scroll Navigation controls on side */}
      <div className="hidden lg:flex flex-col gap-3">
        <button
          onClick={handlePrev}
          disabled={activeIndex === 0}
          className="p-3 bg-[#0c0c0c] border border-white/5 rounded-full hover:bg-white/5 disabled:opacity-30 text-white cursor-pointer transition"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
        <button
          onClick={handleNext}
          disabled={activeIndex === shorts.length - 1}
          className="p-3 bg-[#0c0c0c] border border-white/5 rounded-full hover:bg-white/5 disabled:opacity-30 text-white cursor-pointer transition"
        >
          <ChevronDown className="w-5 h-5" />
        </button>
      </div>

      {/* Main vertical viewer */}
      <div className="relative w-full max-w-[390px] aspect-[9/16] bg-black rounded-2xl overflow-hidden shadow-[0_25px_50px_rgba(0,0,0,0.7)] border border-white/5 flex flex-col justify-end">
        
        {/* HTML5 Loop Video */}
        <video
          ref={(el) => { videoRefs.current[activeIndex] = el; }}
          src={activeShort.videoUrl}
          loop
          playsInline
          muted={isMuted}
          className="absolute inset-0 w-full h-full object-cover cursor-pointer z-0"
          onClick={toggleMuteAll}
        />

        {/* Floating Hearts Layer */}
        <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
          <AnimatePresence>
            {hearts.map((h) => (
              <motion.div
                key={h.id}
                initial={{ opacity: 1, scale: 0.8, y: h.y }}
                animate={{ opacity: 0, scale: 1.5, y: h.y - 120, x: h.x + (Math.random() * 40 - 20) }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="absolute text-indigo-400 text-3xl font-bold"
                style={{ left: h.x, top: h.y }}
              >
                ♥
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Video Overlay Shade */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/40 pointer-events-none z-10"></div>

        {/* Top actions: sound toggle */}
        <div className="absolute top-4 right-4 z-20">
          <button
            onClick={toggleMuteAll}
            className="p-2.5 bg-black/40 backdrop-blur border border-white/5 rounded-full text-white hover:bg-black/60 transition cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

        {/* Custom Creator and details panel overlay */}
        <div className="absolute bottom-4 left-4 right-16 z-20 text-white space-y-3 pointer-events-auto">
          {/* Channel Name */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-black uppercase text-white shadow border border-white/10">
              {activeShort.creatorAvatar || "MS"}
            </div>
            <div className="text-left">
              <p className="text-xs font-extrabold tracking-wide">@{activeShort.creatorName}</p>
              <p className="text-[9px] text-zinc-400 font-medium">Original broadcast loop</p>
            </div>
          </div>

          {/* Description title */}
          <p className="text-xs font-medium leading-relaxed drop-shadow-sm text-left">
            {activeShort.title}
          </p>

          {/* Tags */}
          <div className="flex flex-wrap gap-1">
            {activeShort.tags.map((tag, idx) => (
              <span key={idx} className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">
                #{tag}
              </span>
            ))}
          </div>

          {/* Music track ticker */}
          <div className="flex items-center gap-1.5 text-[10px] text-zinc-300 font-mono">
            <Music className="w-3 h-3 text-indigo-400 animate-spin" style={{ animationDuration: "3s" }} />
            <span className="truncate">Original Audio · @{activeShort.creatorName}</span>
          </div>
        </div>

        {/* Right side floating controls (Likes, Comments, Shares) */}
        <div className="absolute right-3 bottom-6 z-20 flex flex-col items-center gap-4 text-white">
          
          {/* Like */}
          <div className="flex flex-col items-center gap-1">
            <button
              onClick={(e) => handleLike(activeShort.id, e)}
              className={`p-3 rounded-full backdrop-blur border border-white/5 transition active:scale-75 cursor-pointer ${
                likedShorts[activeShort.id]
                  ? "bg-indigo-600 text-white"
                  : "bg-black/40 text-slate-200 hover:bg-black/60"
              }`}
            >
              <Heart className={`w-5 h-5 ${likedShorts[activeShort.id] ? "fill-current" : ""}`} />
            </button>
            <span className="text-[10px] font-bold font-mono">
              {likesCounts[activeShort.id] || activeShort.likes}
            </span>
          </div>

          {/* Comments panel toggle */}
          <div className="flex flex-col items-center gap-1">
            <button
              onClick={() => setShowComments(true)}
              className="p-3 bg-black/40 backdrop-blur border border-white/5 rounded-full text-slate-200 hover:bg-black/60 transition cursor-pointer"
            >
              <MessageSquare className="w-5 h-5" />
            </button>
            <span className="text-[10px] font-bold font-mono">
              {activeShort.commentsCount}
            </span>
          </div>

          {/* Share */}
          <div className="flex flex-col items-center gap-1">
            <button
              onClick={() => alert("Link copied to clipboard! (Simulated)")}
              className="p-3 bg-black/40 backdrop-blur border border-white/5 rounded-full text-slate-200 hover:bg-black/60 transition cursor-pointer"
            >
              <Share2 className="w-5 h-5" />
            </button>
            <span className="text-[10px] font-bold font-mono">SHARE</span>
          </div>

        </div>

      </div>

      {/* Slide-out comments drawer on side for Shorts */}
      {showComments && (
        <div className="w-full max-w-[390px] h-[400px] lg:h-[480px] bg-[#0a0a0a] border border-white/5 rounded-2xl p-4 flex flex-col shadow-2xl animate-fade-in relative z-50">
          <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-3">
            <h4 className="text-xs font-bold text-zinc-100 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
              Clip Conversation
            </h4>
            <button
              onClick={() => setShowComments(false)}
              className="text-zinc-400 hover:text-white font-bold text-sm cursor-pointer"
            >
              ✕
            </button>
          </div>

          {/* Comments List scroll viewport */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1">
            {(shortComments[activeShort.id] || []).map((comm, idx) => (
              <div key={idx} className="bg-[#0c0c0c] border border-white/5 rounded-xl p-2.5 text-left">
                <p className="text-[10px] font-bold text-indigo-400">@{comm.author}</p>
                <p className="text-xs text-zinc-300 mt-1">{comm.text}</p>
              </div>
            ))}
          </div>

          {/* Form input */}
          <form onSubmit={handleAddShortComment} className="flex gap-2 mt-3 pt-3 border-t border-white/5">
            <input
              type="text"
              placeholder="Add reaction comment..."
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              className="flex-1 bg-[#050505] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={!commentInput.trim()}
              className="px-3 py-1 bg-indigo-600 hover:bg-indigo-505 disabled:opacity-50 text-white rounded-lg text-xs font-bold cursor-pointer transition"
            >
              Post
            </button>
          </form>
        </div>
      )}

    </div>
  );
}
