/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from "react";
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Minimize2, 
  RotateCcw,
  Settings,
  Tv,
  Loader2
} from "lucide-react";

interface VideoPlayerProps {
  videoUrl: string;
  thumbnailUrl: string;
}

export default function VideoPlayer({ videoUrl, thumbnailUrl }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [resolution, setResolution] = useState("1080p");
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Sync state if video source changes
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setIsLoading(true);
    if (videoRef.current) {
      videoRef.current.load();
    }
  }, [videoUrl]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play().catch(err => console.log("Play failed: ", err));
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    setCurrentTime(videoRef.current.currentTime);
  };

  const handleDurationChange = () => {
    if (!videoRef.current) return;
    setDuration(videoRef.current.duration);
    setIsLoading(false);
  };

  const handleSeekChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current) return;
    const seekTime = parseFloat(e.target.value);
    videoRef.current.currentTime = seekTime;
    setCurrentTime(seekTime);
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!videoRef.current) return;
    const v = parseFloat(e.target.value);
    videoRef.current.volume = v;
    setVolume(v);
    setIsMuted(v === 0);
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    const nextMute = !isMuted;
    videoRef.current.muted = nextMute;
    setIsMuted(nextMute);
  };

  const handleSpeedChange = (rate: number) => {
    if (!videoRef.current) return;
    videoRef.current.playbackRate = rate;
    setPlaybackRate(rate);
    setShowSettingsMenu(false);
  };

  const handleResolutionChange = (res: string) => {
    setResolution(res);
    setShowSettingsMenu(false);
    // Simulate resolution reload
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 600);
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().then(() => {
        setIsFullscreen(true);
      }).catch(err => {
        console.error("Error enabling fullscreen:", err);
      });
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      });
    }
  };

  useEffect(() => {
    const handleFSChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", handleFSChange);
    return () => document.removeEventListener("fullscreenchange", handleFSChange);
  }, []);

  // Format MM:SS or HH:MM:SS
  const formatTime = (time: number) => {
    if (isNaN(time)) return "00:00";
    const hrs = Math.floor(time / 3600);
    const mins = Math.floor((time % 3600) / 60);
    const secs = Math.floor(time % 60);

    const minStr = mins < 10 ? `0${mins}` : mins;
    const secStr = secs < 10 ? `0${secs}` : secs;

    if (hrs > 0) {
      return `${hrs}:${minStr}:${secStr}`;
    }
    return `${minStr}:${secStr}`;
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl group border border-white/5"
    >
      {/* HTML5 Native Video Tag */}
      <video
        ref={videoRef}
        src={videoUrl}
        poster={thumbnailUrl}
        onTimeUpdate={handleTimeUpdate}
        onDurationChange={handleDurationChange}
        onLoadStart={() => setIsLoading(true)}
        onWaiting={() => setIsLoading(true)}
        onPlaying={() => {
          setIsLoading(false);
          setIsPlaying(true);
        }}
        onPause={() => setIsPlaying(false)}
        className="w-full h-full object-contain cursor-pointer"
        onClick={togglePlay}
        playsInline
      />

      {/* Loading overlay spinner */}
      {isLoading && (
        <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center text-indigo-400 gap-2 backdrop-blur-sm z-20">
          <Loader2 className="w-10 h-10 animate-spin" />
          <span className="text-xs font-semibold text-zinc-300 font-mono tracking-wider">BUFFERING HD STREAM...</span>
        </div>
      )}

      {/* Play/Pause Center Button Overlay (Visible when paused/idle or group-hovered) */}
      {!isLoading && (
        <div 
          onClick={togglePlay}
          className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer z-10"
        >
          <button className="w-16 h-16 rounded-full bg-indigo-600/90 text-white flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.5)] transform scale-90 hover:scale-105 transition active:scale-95 cursor-pointer border border-white/10">
            {isPlaying ? (
              <Pause className="w-6 h-6 fill-current" />
            ) : (
              <Play className="w-6 h-6 fill-current ml-1" />
            )}
          </button>
        </div>
      )}

      {/* Custom Controls Bar Overlay */}
      <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black via-black/70 to-transparent pt-12 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col gap-3.5 z-10">
        
        {/* Progress Slider Bar */}
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-bold font-mono text-zinc-300">
            {formatTime(currentTime)}
          </span>
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleSeekChange}
            className="flex-1 h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 hover:h-2 transition-all duration-150"
            style={{
              background: `linear-gradient(to right, #6366f1 ${
                duration ? (currentTime / duration) * 100 : 0
              }%, rgba(255,255,255,0.08) 0%)`,
            }}
          />
          <span className="text-[10px] font-bold font-mono text-zinc-300">
            {formatTime(duration)}
          </span>
        </div>

        {/* Lower row: Left actions, right actions */}
        <div className="flex items-center justify-between">
          
          {/* Left Buttons: Play, Volume, Mute */}
          <div className="flex items-center gap-4">
            <button
              onClick={togglePlay}
              className="text-white hover:text-indigo-400 transition cursor-pointer"
            >
              {isPlaying ? <Pause className="w-4 h-4 fill-current" /> : <Play className="w-4 h-4 fill-current" />}
            </button>

            <div className="flex items-center gap-1.5 group/vol">
              <button
                onClick={toggleMute}
                className="text-white hover:text-indigo-400 transition cursor-pointer"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={isMuted ? 0 : volume}
                onChange={handleVolumeChange}
                className="w-0 overflow-hidden group-hover/vol:w-16 h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-500 transition-all duration-300"
              />
            </div>

            <span className="text-[10px] bg-indigo-500/15 text-indigo-400 font-extrabold px-2 py-0.5 rounded border border-indigo-500/30 text-center uppercase tracking-wide">
              {resolution}
            </span>
          </div>

          {/* Right Buttons: Settings gear, Fullscreen */}
          <div className="flex items-center gap-4 relative">
            
            {/* Resolution/Speed Settings Dropdown Trigger */}
            <button
              onClick={() => setShowSettingsMenu(!showSettingsMenu)}
              className="text-white hover:text-indigo-400 transition cursor-pointer"
              title="Settings"
            >
              <Settings className="w-4 h-4 animate-hover-spin" />
            </button>

            {/* Simulated Settings Menu */}
            {showSettingsMenu && (
              <div className="absolute right-6 bottom-8 w-44 bg-[#0a0a0a] border border-white/10 rounded-lg shadow-[0_10px_30px_rgba(0,0,0,0.8)] p-2 z-50 text-xs font-medium text-zinc-300 text-left">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 px-2 py-1 border-b border-white/5 mb-1">
                  Playback Speed
                </p>
                <div className="space-y-0.5">
                  {[0.5, 1, 1.5, 2].map((s) => (
                    <button
                      key={s}
                      onClick={() => handleSpeedChange(s)}
                      className={`w-full text-left px-2 py-1 rounded hover:bg-white/5 hover:text-white transition cursor-pointer text-[11px] ${
                        playbackRate === s ? "text-indigo-400 font-bold" : ""
                      }`}
                    >
                      {s === 1 ? "1.0x Normal" : `${s}x`}
                    </button>
                  ))}
                </div>

                <p className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 px-2 py-1 border-b border-white/5 mt-2 mb-1">
                  Video Quality
                </p>
                <div className="space-y-0.5">
                  {["1080p Ultra HD", "720p HD", "480p SD"].map((resOption) => {
                    const code = resOption.split(" ")[0];
                    return (
                      <button
                        key={code}
                        onClick={() => handleResolutionChange(code)}
                        className={`w-full text-left px-2 py-1 rounded hover:bg-white/5 hover:text-white transition cursor-pointer text-[11px] ${
                          resolution === code ? "text-indigo-400 font-bold" : ""
                        }`}
                      >
                        {resOption}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <button
              onClick={toggleFullscreen}
              className="text-white hover:text-indigo-400 transition cursor-pointer"
              title="Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
