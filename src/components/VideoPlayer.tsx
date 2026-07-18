/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect, useMemo } from "react";
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize2, 
  Minimize2, 
  Settings,
  Loader2,
  BookOpen,
  Eye,
  Sparkles,
  ChevronRight,
  Tv,
  PictureInPicture2,
  Globe
} from "lucide-react";

interface VideoPlayerProps {
  videoUrl: string;
  thumbnailUrl: string;
  description?: string;
  isTheatreMode?: boolean;
  onToggleTheatreMode?: () => void;
  initialTime?: number;
  onTimeUpdateCallback?: (time: number) => void;
  onToggleMiniPlayer?: () => void;
}

interface Chapter {
  time: number;
  title: string;
}

export default function VideoPlayer({ 
  videoUrl, 
  thumbnailUrl, 
  description = "", 
  isTheatreMode = false,
  onToggleTheatreMode,
  initialTime = 0,
  onTimeUpdateCallback,
  onToggleMiniPlayer
}: VideoPlayerProps) {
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

  // Auto-Dubbed languages state
  const [audioLanguage, setAudioLanguage] = useState("Original (English)");
  const [isSynthesizingDub, setIsSynthesizingDub] = useState(false);
  const [dubbingTrack, setDubbingTrack] = useState<string | null>(null);

  const handleLanguageChange = (langName: string) => {
    setIsSynthesizingDub(true);
    setDubbingTrack(langName);
    setShowSettingsMenu(false);
    
    // Simulate neural dubbing track translation & swapping
    setTimeout(() => {
      setAudioLanguage(langName);
      setIsSynthesizingDub(false);
    }, 1600);
  };

  // Hover seeks state
  const [hoverTime, setHoverTime] = useState<number | null>(null);
  const [hoverX, setHoverX] = useState<number>(0);

  // Sync state if video source changes
  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(initialTime || 0);
    setIsLoading(true);
    if (videoRef.current) {
      videoRef.current.load();
      if (initialTime) {
        videoRef.current.currentTime = initialTime;
      }
    }
  }, [videoUrl, initialTime]);

  // Parse chapters from description
  const chapters = useMemo<Chapter[]>(() => {
    const total = duration || 120; // fallback default duration in case metadata isn't loaded yet
    
    // Attempt to parse timestamps (e.g. 02:45 or 00:00 or 1:23:45)
    const lines = description.split("\n");
    const parsed: Chapter[] = [];
    
    for (const line of lines) {
      const match = line.match(/(?:(\d{1,2}):)?(\d{1,2}):(\d{2})/);
      if (match) {
        const parts = match[0].split(":");
        let secs = 0;
        if (parts.length === 3) {
          secs = parseInt(parts[0], 10) * 3600 + parseInt(parts[1], 10) * 60 + parseInt(parts[2], 10);
        } else {
          secs = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
        }
        
        let title = line.replace(match[0], "").trim();
        // Strip dashes, brackets, colons, or bullet points
        title = title.replace(/^[\s\-\[\]\:\)\(\~\•\#\*]+/g, "").trim();
        
        if (!title) {
          title = `Section at ${match[0]}`;
        }

        if (!parsed.some(ch => ch.time === secs)) {
          parsed.push({ time: secs, title });
        }
      }
    }

    parsed.sort((a, b) => a.time - b.time);

    // If chapters are parsed but none starts at 00:00, prepend one
    if (parsed.length > 0 && parsed[0].time > 0) {
      parsed.unshift({ time: 0, title: "Introduction" });
    }

    // Fallback/Auto chapters if none parsed
    if (parsed.length === 0) {
      return [
        { time: 0, title: "Opening Hook & Overview" },
        { time: Math.floor(total * 0.25), title: "Core Design Exploration" },
        { time: Math.floor(total * 0.60), title: "Deep Dive Demonstration" },
        { time: Math.floor(total * 0.85), title: "Key Takeaways & Summary" }
      ];
    }

    return parsed;
  }, [description, duration]);

  // Compile segments of chapters
  const segments = useMemo(() => {
    const total = duration || 100;
    const list = [];
    
    for (let i = 0; i < chapters.length; i++) {
      const start = chapters[i].time;
      const end = (i < chapters.length - 1) ? chapters[i + 1].time : total;
      const segDur = Math.max(1, end - start);
      
      list.push({
        start,
        end,
        duration: segDur,
        percent: (segDur / total) * 100,
        title: chapters[i].title
      });
    }
    
    return list;
  }, [chapters, duration]);

  // Find active chapter
  const currentChapter = useMemo(() => {
    if (chapters.length === 0) return null;
    let active = chapters[0];
    for (let i = 0; i < chapters.length; i++) {
      if (currentTime >= chapters[i].time) {
        active = chapters[i];
      } else {
        break;
      }
    }
    return active;
  }, [chapters, currentTime]);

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
    const time = videoRef.current.currentTime;
    setCurrentTime(time);
    if (onTimeUpdateCallback) {
      onTimeUpdateCallback(time);
    }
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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      if (e.key.toLowerCase() === "t" && onToggleTheatreMode) {
        e.preventDefault();
        onToggleTheatreMode();
      } else if (e.key.toLowerCase() === "i" && onToggleMiniPlayer) {
        e.preventDefault();
        onToggleMiniPlayer();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onToggleTheatreMode, onToggleMiniPlayer]);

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

  // Hover Seek bar Calculations
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percent = Math.max(0, Math.min(x / rect.width, 1));
    const targetTime = percent * (duration || 100);
    setHoverTime(targetTime);
    setHoverX(x);
  };

  const handleMouseLeave = () => {
    setHoverTime(null);
  };

  const seekToChapter = (time: number) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = time;
    setCurrentTime(time);
    if (!isPlaying) {
      videoRef.current.play()
        .then(() => setIsPlaying(true))
        .catch(err => console.log(err));
    }
  };

  return (
    <div className="space-y-4">
      {/* Aspect Video frame with Controls */}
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

        {/* AI Dubbing Neural Synthesizer Overlay */}
        {isSynthesizingDub && (
          <div className="absolute inset-0 bg-black/90 flex flex-col items-center justify-center text-indigo-400 gap-4 backdrop-blur-md z-30">
            <div className="flex items-end gap-1.5 h-10">
              <span className="w-1.5 h-5 bg-indigo-500 rounded-full animate-[bounce_1s_infinite_100ms]" />
              <span className="w-1.5 h-8 bg-indigo-500 rounded-full animate-[bounce_1s_infinite_200ms]" />
              <span className="w-1.5 h-10 bg-indigo-500 rounded-full animate-[bounce_1s_infinite_300ms]" />
              <span className="w-1.5 h-6 bg-indigo-500 rounded-full animate-[bounce_1s_infinite_400ms]" />
              <span className="w-1.5 h-4 bg-indigo-500 rounded-full animate-[bounce_1s_infinite_500ms]" />
            </div>
            <div className="flex flex-col items-center gap-1.5 text-center px-8">
              <span className="text-[10px] font-black text-white uppercase tracking-widest font-mono flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                AI Real-Time Dubbing
              </span>
              <p className="text-xs font-bold text-zinc-300">
                Synthesizing speech track in <span className="text-indigo-400">{dubbingTrack}</span>...
              </p>
              <p className="text-[9px] text-zinc-500 font-mono">
                Matching original speaker voice dynamics, emotion, and timings
              </p>
            </div>
          </div>
        )}

        {/* Play/Pause Center Button Overlay */}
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
          
          {/* Progress Slider Bar with Segmented Chapters support */}
          <div className="flex items-center gap-3">
            <span className="text-[10px] font-bold font-mono text-zinc-300 shrink-0 select-none">
              {formatTime(currentTime)}
            </span>
            
            {/* Interactive Seek Bar container */}
            <div 
              className="flex-1 h-4 relative flex items-center group/seek"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
            >
              {/* Segmented Track Background */}
              <div className="absolute inset-x-0 h-1.5 flex gap-[3px] items-center pointer-events-none">
                {segments.map((seg, idx) => {
                  let fillPercent = 0;
                  if (currentTime >= seg.end) {
                    fillPercent = 100;
                  } else if (currentTime > seg.start) {
                    fillPercent = ((currentTime - seg.start) / (seg.end - seg.start)) * 100;
                  }

                  return (
                    <div
                      key={idx}
                      style={{ width: `${seg.percent}%` }}
                      className="h-1 bg-white/15 rounded-sm overflow-hidden relative group-hover/seek:h-1.5 transition-all duration-150"
                    >
                      <div
                        style={{ width: `${fillPercent}%` }}
                        className="h-full bg-indigo-500 rounded-sm"
                      />
                    </div>
                  );
                })}
              </div>

              {/* Invisible native range slider input overlayed perfectly */}
              <input
                type="range"
                min={0}
                max={duration || 100}
                value={currentTime}
                onChange={handleSeekChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />

              {/* Hover Chapter Tooltip */}
              {hoverTime !== null && (
                <div
                  className="absolute bottom-full mb-3.5 bg-black/95 border border-white/10 rounded-xl p-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.95)] z-50 pointer-events-none flex flex-col gap-1 text-left min-w-[170px] max-w-[240px] transform -translate-x-1/2 backdrop-blur-sm"
                  style={{ left: `${hoverX}px` }}
                >
                  <div className="flex items-center justify-between gap-2 border-b border-white/5 pb-1">
                    <span className="text-[9px] font-black text-indigo-400 font-mono tracking-wider uppercase">Chapters Seek</span>
                    <span className="text-[10px] font-bold font-mono text-white bg-indigo-600/30 px-1.5 py-0.5 rounded">
                      {formatTime(hoverTime)}
                    </span>
                  </div>
                  <p className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider font-mono mt-0.5">Section Title</p>
                  <p className="text-xs font-bold text-zinc-100 leading-snug line-clamp-2">
                    {getChapterAtTime(hoverTime)?.title}
                  </p>
                </div>
              )}
            </div>

            <span className="text-[10px] font-bold font-mono text-zinc-300 shrink-0 select-none">
              {formatTime(duration)}
            </span>
          </div>

          {/* Lower row: Left actions, right actions */}
          <div className="flex items-center justify-between">
            
            {/* Left Buttons: Play, Volume, Mute, Active Chapter Indicator */}
            <div className="flex items-center gap-4 min-w-0">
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

              <span className="text-[10px] bg-indigo-500/15 text-indigo-400 font-extrabold px-2 py-0.5 rounded border border-indigo-500/30 text-center uppercase tracking-wide shrink-0">
                {resolution}
              </span>

              <span className="text-[10px] bg-indigo-500/15 text-indigo-400 font-extrabold px-2 py-0.5 rounded border border-indigo-500/30 text-center uppercase tracking-wide shrink-0 flex items-center gap-1" title={`Audio track: ${audioLanguage}`}>
                <Globe className="w-3 h-3 text-indigo-400 shrink-0 animate-pulse" />
                <span>{audioLanguage.replace(" (Original)", "").replace(" (Español)", "").replace(" (Français)", "").replace(" (Deutsch)", "").replace(" (हिन्दी)", "").replace(" (日本語)", "").replace(" (Português)", "").replace(" (中文)", "").replace(" (Original)", "")}</span>
              </span>

              {/* Active Chapter Label on controls bar */}
              {currentChapter && (
                <div className="hidden sm:flex items-center gap-1.5 border-l border-white/10 pl-3.5 min-w-0">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span className="text-[10px] text-zinc-400 font-mono shrink-0">Now Playing:</span>
                  <span className="text-[10px] text-zinc-200 font-extrabold truncate uppercase tracking-wider">
                    {currentChapter.title}
                  </span>
                </div>
              )}
            </div>

            {/* Right Buttons: Settings gear, Fullscreen */}
            <div className="flex items-center gap-4 relative shrink-0">
              
              <button
                onClick={() => setShowSettingsMenu(!showSettingsMenu)}
                className="text-white hover:text-indigo-400 transition cursor-pointer"
                title="Settings"
              >
                <Settings className="w-4 h-4" />
              </button>

              {/* Settings Dropdown */}
              {showSettingsMenu && (
                <div className="absolute right-6 bottom-8 w-52 bg-[#0a0a0a] border border-white/10 rounded-lg shadow-[0_10px_30px_rgba(0,0,0,0.8)] p-2.5 z-50 text-xs font-medium text-zinc-300 text-left">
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

                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-500 px-2 py-1 border-b border-white/5 mt-2 mb-1">
                    AI Auto-Dubbing
                  </p>
                  <div className="max-h-36 overflow-y-auto space-y-0.5 pr-1 scrollbar-thin scrollbar-thumb-zinc-800">
                    {[
                      "Original (English)",
                      "Spanish (Español)",
                      "French (Français)",
                      "German (Deutsch)",
                      "Hindi (हिन्दी)",
                      "Japanese (日本語)",
                      "Portuguese (Português)",
                      "Chinese (中文)"
                    ].map((lang) => (
                      <button
                        key={lang}
                        onClick={() => handleLanguageChange(lang)}
                        className={`w-full text-left px-2 py-1.5 rounded hover:bg-white/5 hover:text-white transition cursor-pointer text-[10px] flex items-center justify-between ${
                          audioLanguage === lang || (audioLanguage.startsWith(lang) && lang !== "Original (English)")
                            ? "text-indigo-400 font-bold bg-white/5"
                            : ""
                        }`}
                      >
                        <span className="truncate">{lang}</span>
                        {lang !== "Original (English)" && (
                          <span className="text-[8px] bg-indigo-500/15 text-indigo-400 px-1 py-0.2 rounded font-mono uppercase font-black shrink-0 ml-1">
                            AI
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {onToggleTheatreMode && (
                <button
                  onClick={onToggleTheatreMode}
                  className={`transition cursor-pointer ${
                    isTheatreMode ? "text-indigo-400 hover:text-indigo-300 scale-110" : "text-white hover:text-indigo-400"
                  }`}
                  title={isTheatreMode ? "Default view (t)" : "Theatre mode (t)"}
                >
                  <Tv className="w-4.5 h-4.5" />
                </button>
              )}

              {onToggleMiniPlayer && (
                <button
                  onClick={onToggleMiniPlayer}
                  className="text-white hover:text-indigo-400 transition cursor-pointer"
                  title="Mini-Player (i)"
                >
                  <PictureInPicture2 className="w-4.5 h-4.5" />
                </button>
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

      {/* Interactive Chapters List Explorer (rendered beautifully beneath player) */}
      {chapters.length > 0 && (
        <div className="bg-[#050508] border border-white/5 rounded-2xl p-4 space-y-3.5 text-left">
          <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-400" />
              <div>
                <h4 className="text-xs font-black text-zinc-300 uppercase tracking-wider">
                  Timeline Chapters
                </h4>
                <p className="text-[10px] text-zinc-500 font-mono">Click to jump directly to sections</p>
              </div>
            </div>
            <span className="text-[10px] font-mono bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-full font-bold">
              {chapters.length} segments
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {chapters.map((ch, idx) => {
              const isActive = currentChapter?.time === ch.time;
              return (
                <button
                  key={idx}
                  onClick={() => seekToChapter(ch.time)}
                  className={`p-3 rounded-xl border text-left transition-all duration-200 cursor-pointer flex flex-col justify-between h-18 text-left ${
                    isActive
                      ? "bg-indigo-600/15 border-indigo-500/40 text-white shadow-lg shadow-indigo-600/5 ring-1 ring-indigo-500/30"
                      : "bg-[#0b0b0f] border-white/5 text-zinc-400 hover:border-zinc-700 hover:text-white"
                  }`}
                >
                  <span className="text-[10px] font-mono font-bold text-indigo-400 block mb-1">
                    {formatTime(ch.time)}
                  </span>
                  <span className="text-xs font-bold truncate w-full block">
                    {ch.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );

  // Helper inside function scope
  function getChapterAtTime(time: number) {
    if (chapters.length === 0) return null;
    let activeCh = chapters[0];
    for (let i = 0; i < chapters.length; i++) {
      if (chapters[i].time <= time) {
        activeCh = chapters[i];
      } else {
        break;
      }
    }
    return activeCh;
  }
}
