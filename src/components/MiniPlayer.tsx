/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from "react";
import { motion } from "motion/react";
import { Play, Pause, Maximize2, X, Volume2, VolumeX, Loader2 } from "lucide-react";
import { Video } from "../types";

interface MiniPlayerProps {
  video: Video;
  initialTime: number;
  isPlaying: boolean;
  onTimeUpdate: (time: number) => void;
  onClose: () => void;
  onExpand: () => void;
}

export default function MiniPlayer({
  video,
  initialTime,
  isPlaying: initialIsPlaying,
  onTimeUpdate,
  onClose,
  onExpand,
}: MiniPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(initialIsPlaying);
  const [currentTime, setCurrentTime] = useState(initialTime);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  // Sync video source or initial time change
  useEffect(() => {
    setCurrentTime(initialTime);
    setIsLoading(true);
    if (videoRef.current) {
      videoRef.current.load();
      videoRef.current.currentTime = initialTime;
      if (initialIsPlaying) {
        videoRef.current.play()
          .then(() => setIsPlaying(true))
          .catch(err => console.log("Mini player autoplay failed:", err));
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  }, [video.videoUrl, initialTime, initialIsPlaying]);

  const togglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(err => console.log("Mini player play failed:", err));
    }
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const time = videoRef.current.currentTime;
    setCurrentTime(time);
    onTimeUpdate(time);
  };

  const handleLoadedMetadata = () => {
    if (!videoRef.current) return;
    setDuration(videoRef.current.duration);
    setIsLoading(false);
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!videoRef.current) return;
    const nextMute = !isMuted;
    videoRef.current.muted = nextMute;
    setIsMuted(nextMute);
  };

  // Format MM:SS
  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const mins = Math.floor(time / 60);
    const secs = Math.floor(time % 60);
    const minStr = mins < 10 ? `0${mins}` : mins;
    const secStr = secs < 10 ? `0${secs}` : secs;
    return `${minStr}:${secStr}`;
  };

  const progressPercent = duration ? (currentTime / duration) * 100 : 0;

  return (
    <motion.div
      drag
      dragMomentum={false}
      dragElastic={0.05}
      initial={{ opacity: 0, scale: 0.9, y: 50 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.9, y: 50 }}
      whileDrag={{ scale: 1.03 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="fixed bottom-4 right-4 w-72 sm:w-80 md:w-96 aspect-video bg-black rounded-xl overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.8)] border border-white/10 z-[9999] cursor-grab active:cursor-grabbing flex flex-col justify-end group select-none"
    >
      {/* Video element */}
      <video
        ref={videoRef}
        src={video.videoUrl}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onWaiting={() => setIsLoading(true)}
        onPlaying={() => setIsLoading(false)}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        playsInline
      />

      {/* Loading Spinner */}
      {isLoading && (
        <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-indigo-400 z-10 pointer-events-none">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      )}

      {/* Gradient Dark Overlay */}
      <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-black/60 transition-opacity duration-300 pointer-events-none ${
        isHovered ? "opacity-100" : "opacity-0"
      }`} />

      {/* Header Info Panel (Title and Close Button) */}
      <div className={`absolute top-0 inset-x-0 p-3 flex items-start justify-between gap-3 transition-all duration-300 pointer-events-none ${
        isHovered ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"
      }`}>
        <div className="min-w-0 pr-4">
          <h4 className="text-[11px] font-black text-indigo-400 uppercase tracking-widest font-mono">
            MINI-PLAYER
          </h4>
          <p className="text-xs font-bold text-white truncate drop-shadow-sm">
            {video.title}
          </p>
        </div>
        
        {/* Actions (Floating close / expand) */}
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            onClick={onExpand}
            className="p-1.5 rounded-full bg-black/55 text-white hover:bg-indigo-600 hover:text-white transition cursor-pointer"
            title="Expand Player"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-black/55 text-white hover:bg-red-600 hover:text-white transition cursor-pointer"
            title="Dismiss Video"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Playback Controls Row (Middle Overlay) */}
      <div className={`absolute inset-0 flex items-center justify-center gap-4 transition-opacity duration-300 ${
        isHovered ? "opacity-100" : "opacity-0 pointer-events-none"
      }`}>
        <button
          onClick={toggleMute}
          className="p-2 rounded-full bg-black/50 text-white hover:bg-zinc-800 transition cursor-pointer pointer-events-auto"
        >
          {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          onClick={togglePlay}
          className="p-3.5 rounded-full bg-indigo-600 text-white hover:bg-indigo-500 transition cursor-pointer transform hover:scale-105 active:scale-95 pointer-events-auto"
        >
          {isPlaying ? (
            <Pause className="w-5 h-5 fill-current" />
          ) : (
            <Play className="w-5 h-5 fill-current ml-0.5" />
          )}
        </button>

        <button
          onClick={onExpand}
          className="p-2 rounded-full bg-black/50 text-white hover:bg-zinc-800 transition cursor-pointer pointer-events-auto"
          title="Return to watch page"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom Progress details */}
      <div className="absolute bottom-0 inset-x-0 p-2 flex flex-col gap-1 z-10 pointer-events-none">
        {/* Time stamps */}
        <div className={`flex justify-between items-center text-[9px] font-bold font-mono text-zinc-300 px-1 transition-opacity duration-300 ${
          isHovered ? "opacity-100" : "opacity-0"
        }`}>
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>

        {/* Progress bar */}
        <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-indigo-500 rounded-full transition-all duration-100 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>
    </motion.div>
  );
}
