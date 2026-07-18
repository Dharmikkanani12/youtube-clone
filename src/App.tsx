/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import VideoGrid from "./components/VideoGrid";
import VideoPlayer from "./components/VideoPlayer";
import CommentsSection from "./components/CommentsSection";
import AICreatorChat from "./components/AICreatorChat";
import ShortsViewer from "./components/ShortsViewer";
import UploadModal from "./components/UploadModal";
import ChannelProfile from "./components/ChannelProfile";
import AICreatorStudio from "./components/AICreatorStudio";
import MoodPlaylists from "./components/MoodPlaylists";
import MiniPlayer from "./components/MiniPlayer";
import { Video, ShortVideo, Comment, Playlist, Channel, Notification } from "./types";
import { 
  Tv, 
  Flame, 
  Heart, 
  Clock, 
  History as HistoryIcon, 
  Sparkles, 
  Compass, 
  Bot, 
  MessageSquare,
  ChevronDown,
  ChevronUp,
  ThumbsUp,
  Share2,
  CheckCircle,
  HelpCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import ReactMarkdown from "react-markdown";

export default function App() {
  // Global View / Navigation States
  const [activeTab, setActiveTab] = useState<string>("home");
  const [selectedVideo, setSelectedVideo] = useState<Video | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Core Datasets
  const [videos, setVideos] = useState<Video[]>([]);
  const [shorts, setShorts] = useState<ShortVideo[]>([]);
  const [comments, setComments] = useState<Record<string, Comment[]>>({});

  // User Space Preferences (Local State)
  const [subscribedChannelIds, setSubscribedChannelIds] = useState<string[]>(["c1", "c4"]);
  const [likedVideoIds, setLikedVideoIds] = useState<string[]>([]);
  const [savedVideoIds, setSavedVideoIds] = useState<string[]>([]);
  const [historyVideoIds, setHistoryVideoIds] = useState<string[]>([]);
  
  // Custom User Channel
  const [userChannel, setUserChannel] = useState<Channel>({
    id: "user_channel",
    name: "My Broadcast Space",
    avatar: "MC",
    banner: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
    subscribers: 0,
    description: "Welcome to my creative studio workspace. Hit publish to deploy new video loops!",
    verified: false
  });

  // Notifications List
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "n1",
      title: "Mori Studio uploaded a video",
      message: "Check out the new Art of Creative Coding VFX masterclass!",
      createdAt: "10m ago",
      isRead: false,
      thumbnail: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=120 w=120&q=80"
    },
    {
      id: "n2",
      title: "Studio Growth Metric 🚀",
      message: "Your channel bio was custom formatted successfully.",
      createdAt: "1h ago",
      isRead: false
    }
  ]);

  // Modal / Toast overlays
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Collapsible Video Description state
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);
  
  // AI Video Summaries state
  const [summaries, setSummaries] = useState<Record<string, string>>({});
  const [isSummarizing, setIsSummarizing] = useState(false);
  
  // Tab for Watch Page side elements ("next" vs "chat")
  const [watchSidebarTab, setWatchSidebarTab] = useState<"next" | "chat">("next");

  // Theatre Mode state
  const [isTheatreMode, setIsTheatreMode] = useState(false);

  // Mini-Player state
  const [miniPlayerTime, setMiniPlayerTime] = useState(0);
  const [miniPlayerActive, setMiniPlayerActive] = useState(false);
  const [miniPlayerPlaying, setMiniPlayerPlaying] = useState(false);

  // Automatically minimize playing video into Mini-Player when navigating away from Watch tab
  useEffect(() => {
    if (activeTab !== "watch" && selectedVideo !== null) {
      setMiniPlayerActive(true);
      setMiniPlayerPlaying(true);
    }
  }, [activeTab, selectedVideo]);

  // Fetch initial datasets from server-side Express endpoints
  useEffect(() => {
    async function loadData() {
      try {
        const videoRes = await fetch("/api/videos");
        const videoData = await videoRes.json();
        setVideos(videoData);

        const shortsRes = await fetch("/api/shorts");
        const shortsData = await shortsRes.json();
        setShorts(shortsData);
      } catch (err) {
        console.error("Could not fetch fullstack backend database:", err);
      }
    }
    loadData();
  }, []);

  // Sync active video comments from server on watch trigger
  useEffect(() => {
    if (selectedVideo) {
      async function loadComments() {
        try {
          const res = await fetch(`/api/videos/${selectedVideo.id}/comments`);
          const data = await res.json();
          setComments(prev => ({ ...prev, [selectedVideo.id]: data }));
        } catch (err) {
          console.error("Failed to load live comment updates:", err);
        }
      }
      loadComments();
    }
  }, [selectedVideo]);

  // Helper: Raise styled slide-up notification toasts
  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // AI Video Summarization logic utilizing server-side Gemini endpoint
  const handleSummarizeVideo = async (videoId: string) => {
    if (summaries[videoId]) {
      triggerToast("AI Summary is already generated below! ✨");
      return;
    }
    setIsSummarizing(true);
    try {
      const res = await fetch(`/api/videos/${videoId}/summarize`, {
        method: "POST"
      });
      const data = await res.json();
      if (data.summary) {
        setSummaries(prev => ({ ...prev, [videoId]: data.summary }));
        triggerToast("Gemini summarized this video perfectly! 🚀");
      } else {
        triggerToast("Failed to generate AI summary: " + (data.error || "unknown error"));
      }
    } catch (err) {
      console.error("Summarization request failed:", err);
      triggerToast("Error communicating with AI summarizer.");
    } finally {
      setIsSummarizing(false);
    }
  };

  // Channel database generator
  const getChannelDetails = (creatorId: string): Channel => {
    if (creatorId === "user_channel") {
      return userChannel;
    }
    const match = videos.find(v => v.creatorId === creatorId);
    return {
      id: creatorId,
      name: match?.creatorName || "Creator Space",
      avatar: match?.creatorAvatar || "CS",
      banner: "https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=1200&q=80",
      subscribers: match?.creatorSubscribers || 1000,
      description: `Welcome to the official verified ${match?.creatorName || "Creator"} hub portfolio. Watch what moves you.`,
      verified: match?.creatorVerified || false
    };
  };

  // Actions
  const handleWatchVideo = (video: Video) => {
    setSelectedVideo(video);
    setActiveTab("watch");
    setDescriptionExpanded(false);
    setWatchSidebarTab("next");
    setMiniPlayerActive(false);
    setMiniPlayerTime(0);
    setMiniPlayerPlaying(true);

    // Add to history
    if (!historyVideoIds.includes(video.id)) {
      setHistoryVideoIds([video.id, ...historyVideoIds]);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleSubscribe = (creatorId: string) => {
    const isSub = subscribedChannelIds.includes(creatorId);
    const creatorVideo = videos.find(v => v.creatorId === creatorId);
    const name = creatorVideo?.creatorName || "Creator";

    if (isSub) {
      setSubscribedChannelIds(subscribedChannelIds.filter(id => id !== creatorId));
      triggerToast(`Unsubscribed from ${name}`);
    } else {
      setSubscribedChannelIds([...subscribedChannelIds, creatorId]);
      triggerToast(`Subscribed to ${name}! 🔔`);
      
      // Post high-priority sub notification
      const newNotification: Notification = {
        id: `n_sub_${Date.now()}`,
        title: "New Channel Subscribed",
        message: `You are now receiving broadcasts from ${name}.`,
        createdAt: "Just now",
        isRead: false
      };
      setNotifications([newNotification, ...notifications]);
    }
  };

  const handleToggleLike = (videoId: string) => {
    const isLiked = likedVideoIds.includes(videoId);
    if (isLiked) {
      setLikedVideoIds(likedVideoIds.filter(id => id !== videoId));
      triggerToast("Removed from Liked Videos");
    } else {
      setLikedVideoIds([...likedVideoIds, videoId]);
      triggerToast("Added to Liked Videos ♥");
    }
  };

  const handleToggleSave = (videoId: string) => {
    const isSaved = savedVideoIds.includes(videoId);
    if (isSaved) {
      setSavedVideoIds(savedVideoIds.filter(id => id !== videoId));
      triggerToast("Removed from Watch Later queue");
    } else {
      setSavedVideoIds([...savedVideoIds, videoId]);
      triggerToast("Saved to Watch Later queue ◷");
    }
  };

  const handleAddComment = (comment: Comment) => {
    const videoId = comment.videoId;
    setComments(prev => ({
      ...prev,
      [videoId]: [comment, ...(prev[videoId] || [])]
    }));
    triggerToast("Comment published!");
  };

  const handleSimulateAISubmission = (comment: Comment) => {
    const videoId = comment.videoId;
    setComments(prev => ({
      ...prev,
      [videoId]: [comment, ...(prev[videoId] || [])]
    }));
    triggerToast("Simulated viewer comment posted! 🤖");
  };

  const handleUploadSuccess = (newVideo: Video) => {
    setVideos([newVideo, ...videos]);
    setShowUploadModal(false);
    triggerToast("Video successfully published to streamly! 🎉");
    
    // Switch to user channel tab to view newly uploaded video
    setActiveTab("channel_user_channel");
  };

  const handleUpdateUserChannel = (name: string, bio: string, banner: string) => {
    setUserChannel({
      ...userChannel,
      name,
      description: bio,
      banner
    });
    triggerToast("Channel customizations saved successfully!");
  };

  const handleMarkNotificationAsRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, isRead: true } : n));
  };

  const handleRefreshRecommendations = () => {
    setVideos([...videos].sort(() => Math.random() - 0.5));
    triggerToast("Home recommendations refreshed!");
  };

  // Subscribed channels list with details for Sidebar
  const subscribedChannelsList = subscribedChannelIds.map(id => {
    const channel = getChannelDetails(id);
    return { id, name: channel.name, avatar: channel.avatar };
  });

  return (
    <div className="flex flex-col min-h-screen bg-[#050505] text-zinc-100 selection:bg-indigo-600 selection:text-white">
      
      {/* Navbar top header bar */}
      <Navbar
        onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
        searchQuery={searchQuery}
        setSearchQuery={(q) => {
          setSearchQuery(q);
          if (q.trim() !== "" && activeTab !== "home") {
            setActiveTab("home");
          }
        }}
        onOpenUpload={() => setShowUploadModal(true)}
        notifications={notifications}
        onMarkNotificationAsRead={handleMarkNotificationAsRead}
        onNavigateToChannel={() => setActiveTab("channel_user_channel")}
        channelName={userChannel.name}
        channelAvatar={userChannel.avatar}
      />

      {/* Primary body layout structure */}
      <div className="flex flex-1 relative">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={(tab) => {
            setActiveTab(tab);
            setSelectedVideo(null);
            setSearchQuery("");
          }}
          subscribedChannels={subscribedChannelsList}
          isCollapsed={sidebarCollapsed}
        />

        {/* Content canvas panel */}
        <main className="flex-1 overflow-x-hidden p-6 md:p-8 space-y-6">

          {activeTab === "home" && (
            <div className="space-y-8 animate-fade-in">
              {/* Dynamic Hero banner */}
              <div className="relative h-60 sm:h-72 rounded-3xl overflow-hidden shadow-2xl border border-white/5">
                <img 
                  src="https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1200&q=80" 
                  alt="Live music performance" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black via-black/65 to-transparent"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent"></div>
                
                {/* Hero details overlay */}
                <div className="absolute left-6 bottom-6 sm:left-10 sm:bottom-10 space-y-3.5 max-w-lg text-left">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold tracking-widest bg-indigo-600 text-white px-2.5 py-1 rounded-full animate-pulse shadow-[0_0_15px_rgba(99,102,241,0.5)]">
                    ● BROADCASTING LIVE NOW
                  </span>
                  <h2 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
                    Sessions from the Sydney Opera House
                  </h2>
                  <p className="text-xs text-zinc-300 leading-relaxed line-clamp-2">
                    Front-row symphonies, modern synthesis concerts, creative designer talkshows, and cinematic music performances straight from the harbor.
                  </p>
                  <button 
                    onClick={() => handleWatchVideo(videos[0] || videos[5])}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs px-5 py-2.5 rounded-xl shadow-[0_4px_12px_rgba(79,70,229,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all cursor-pointer"
                  >
                    Tune In Live ➔
                  </button>
                </div>
              </div>

              {/* Video Grid section */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-extrabold text-zinc-100 tracking-tight flex items-center gap-2">
                      <Compass className="w-5 h-5 text-indigo-400" /> Made For You
                    </h3>
                    <p className="text-xs text-zinc-400">Personalized streams updated in real time</p>
                  </div>
                </div>

                <VideoGrid
                  videos={videos}
                  onWatch={handleWatchVideo}
                  onNavigateToChannel={(channelId) => setActiveTab(`channel_${channelId}`)}
                  searchQuery={searchQuery}
                  onRefreshRecommendations={handleRefreshRecommendations}
                />
              </div>
            </div>
          )}

          {activeTab === "shorts" && (
            <div className="animate-fade-in">
              <ShortsViewer shorts={shorts} />
            </div>
          )}

          {activeTab === "subscriptions" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-white/5 pb-3">
                <h2 className="text-xl font-extrabold text-zinc-100 tracking-tight flex items-center gap-2">
                  <Tv className="w-5 h-5 text-indigo-400" /> Subscriptions Feed
                </h2>
                <p className="text-xs text-zinc-400">Latest broadcasts from your subscribed creators</p>
              </div>

              {subscribedChannelIds.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center glass-panel rounded-2xl max-w-md mx-auto p-8">
                  <Tv className="w-12 h-12 text-indigo-400/80 mb-3" />
                  <h4 className="font-extrabold text-zinc-100">No subscriptions yet</h4>
                  <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                    Subscribe to creators from the home feed or their channel profile pages to stay updated with their latest video loops!
                  </p>
                </div>
              ) : (
                <VideoGrid
                  videos={videos.filter(v => subscribedChannelIds.includes(v.creatorId))}
                  onWatch={handleWatchVideo}
                  onNavigateToChannel={(channelId) => setActiveTab(`channel_${channelId}`)}
                  searchQuery={searchQuery}
                />
              )}
            </div>
          )}

          {activeTab === "library" && (
            <div className="space-y-8 animate-fade-in">
              <div className="border-b border-white/5 pb-3">
                <h2 className="text-xl font-extrabold text-zinc-100 tracking-tight">Your Library space</h2>
                <p className="text-xs text-zinc-400">Everything you have watched, saved, or liked</p>
              </div>

              {/* AI Auto-Curated Mood Playlists */}
              <MoodPlaylists
                likedVideoIds={likedVideoIds}
                savedVideoIds={savedVideoIds}
                videos={videos}
                onWatchVideo={handleWatchVideo}
                triggerToast={triggerToast}
              />

              {/* Liked list segment */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                  <Heart className="w-4 h-4 text-indigo-500 fill-indigo-500/10" /> Liked Videos ({likedVideoIds.length})
                </h3>
                {likedVideoIds.length === 0 ? (
                  <p className="text-xs text-zinc-500 italic">No liked videos yet.</p>
                ) : (
                  <VideoGrid 
                    videos={videos.filter(v => likedVideoIds.includes(v.id))} 
                    onWatch={handleWatchVideo} 
                    onNavigateToChannel={(channelId) => setActiveTab(`channel_${channelId}`)} 
                    searchQuery="" 
                  />
                )}
              </div>

              {/* Watch Later list segment */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-400" /> Watch Later queue ({savedVideoIds.length})
                </h3>
                {savedVideoIds.length === 0 ? (
                  <p className="text-xs text-zinc-500 italic">Your Watch Later list is empty.</p>
                ) : (
                  <VideoGrid 
                    videos={videos.filter(v => savedVideoIds.includes(v.id))} 
                    onWatch={handleWatchVideo} 
                    onNavigateToChannel={(channelId) => setActiveTab(`channel_${channelId}`)} 
                    searchQuery="" 
                  />
                )}
              </div>
            </div>
          )}

          {activeTab === "history" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-white/5 pb-3 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-extrabold text-zinc-100 tracking-tight flex items-center gap-2">
                    <HistoryIcon className="w-5 h-5 text-indigo-400" /> Watch History
                  </h2>
                  <p className="text-xs text-zinc-400">Recently streamed videos in this session</p>
                </div>
                {historyVideoIds.length > 0 && (
                  <button
                    onClick={() => {
                      setHistoryVideoIds([]);
                      triggerToast("History cleared successfully!");
                    }}
                    className="text-xs text-indigo-400 hover:text-indigo-300 font-bold border border-indigo-950/40 px-3 py-1.5 rounded-lg cursor-pointer"
                  >
                    Clear History
                  </button>
                )}
              </div>

              {historyVideoIds.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center glass-panel rounded-2xl max-w-sm mx-auto p-6">
                  <HistoryIcon className="w-10 h-10 text-indigo-400/80 mb-3" />
                  <h5 className="font-bold text-zinc-100 text-xs uppercase">No history logged</h5>
                  <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                    Start watching videos from the feed to populate your dynamic history log stream!
                  </p>
                </div>
              ) : (
                <VideoGrid
                  videos={videos.filter(v => historyVideoIds.includes(v.id))}
                  onWatch={handleWatchVideo}
                  onNavigateToChannel={(channelId) => setActiveTab(`channel_${channelId}`)}
                  searchQuery={searchQuery}
                />
              )}
            </div>
          )}

          {activeTab === "liked" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-white/5 pb-3">
                <h2 className="text-xl font-extrabold text-zinc-100 tracking-tight flex items-center gap-2">
                  <Heart className="w-5 h-5 text-indigo-400 fill-indigo-500/10" /> Liked Videos
                </h2>
                <p className="text-xs text-zinc-400">All videos you have highly rated</p>
              </div>

              {likedVideoIds.length === 0 ? (
                <p className="text-zinc-500 italic text-center py-12 text-xs">No liked videos yet.</p>
              ) : (
                <VideoGrid
                  videos={videos.filter(v => likedVideoIds.includes(v.id))}
                  onWatch={handleWatchVideo}
                  onNavigateToChannel={(channelId) => setActiveTab(`channel_${channelId}`)}
                  searchQuery={searchQuery}
                />
              )}
            </div>
          )}

          {activeTab === "watchlater" && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-white/5 pb-3">
                <h2 className="text-xl font-extrabold text-zinc-100 tracking-tight flex items-center gap-2">
                  <Clock className="w-5 h-5 text-indigo-400" /> Watch Later Queue
                </h2>
                <p className="text-xs text-zinc-400">Saved videos queue</p>
              </div>

              {savedVideoIds.length === 0 ? (
                <p className="text-zinc-500 italic text-center py-12 text-xs">Your Watch Later queue is empty.</p>
              ) : (
                <VideoGrid
                  videos={videos.filter(v => savedVideoIds.includes(v.id))}
                  onWatch={handleWatchVideo}
                  onNavigateToChannel={(channelId) => setActiveTab(`channel_${channelId}`)}
                  searchQuery={searchQuery}
                />
              )}
            </div>
          )}

          {activeTab === "ai-creator" && (
            <AICreatorStudio
              videos={videos}
              shorts={shorts}
              onAddGeneratedVideo={(newVideo) => {
                setVideos([newVideo, ...videos]);
                triggerToast("AI broadcast deployed and published! 🚀");
                setActiveTab("home");
              }}
              creatorName={userChannel.name}
              creatorAvatar={userChannel.avatar}
              userChannel={userChannel}
            />
          )}

          {/* Dynamic Watch View (Immersive player + creator chat + comment thread) */}
          {activeTab === "watch" && selectedVideo && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-fade-in text-left">
              
              {/* Custom Video Player container */}
              <div className={
                isTheatreMode 
                  ? "lg:col-span-3 lg:col-start-1 lg:row-start-1" 
                  : "lg:col-span-2 lg:col-start-1 lg:row-start-1"
              }>
                <VideoPlayer
                  videoUrl={selectedVideo.videoUrl}
                  thumbnailUrl={selectedVideo.thumbnailUrl}
                  description={selectedVideo.description}
                  isTheatreMode={isTheatreMode}
                  onToggleTheatreMode={() => setIsTheatreMode(!isTheatreMode)}
                  initialTime={miniPlayerTime}
                  onTimeUpdateCallback={(time) => setMiniPlayerTime(time)}
                  onToggleMiniPlayer={() => {
                    setMiniPlayerActive(true);
                    setActiveTab("home");
                  }}
                />
              </div>

              {/* Video details & comments section */}
              <div className="lg:col-span-2 lg:col-start-1 lg:row-start-2 space-y-6">

                {/* Video metrics details, likes, description */}
                <div className="space-y-4">
                  <h1 className="text-lg sm:text-xl font-extrabold text-zinc-100 tracking-tight leading-snug">
                    {selectedVideo.title}
                  </h1>

                  {/* Creator row and action interactions */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => setActiveTab(`channel_${selectedVideo.creatorId}`)}
                        className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-sm font-black uppercase text-white flex-shrink-0 cursor-pointer shadow border border-white/10"
                      >
                        {selectedVideo.creatorAvatar}
                      </button>
                      <div className="min-w-0">
                        <h4 
                          onClick={() => setActiveTab(`channel_${selectedVideo.creatorId}`)}
                          className="text-xs font-extrabold text-zinc-200 flex items-center gap-1 hover:text-indigo-400 cursor-pointer"
                        >
                          {selectedVideo.creatorName}
                          {selectedVideo.creatorVerified && (
                            <CheckCircle className="w-3.5 h-3.5 text-indigo-500 fill-indigo-500/10" />
                          )}
                        </h4>
                        <p className="text-[10px] text-zinc-400 font-mono">
                          {selectedVideo.creatorId === "user_channel" ? "Personal Space" : `${selectedVideo.creatorSubscribers.toLocaleString()} subscribers`}
                        </p>
                      </div>

                      {/* Subscribe */}
                      {selectedVideo.creatorId !== "user_channel" && (
                        <button
                          onClick={() => handleToggleSubscribe(selectedVideo.creatorId)}
                          className={`ml-3 font-bold text-[11px] px-4 py-2 rounded-lg transition-all duration-150 cursor-pointer ${
                            subscribedChannelIds.includes(selectedVideo.creatorId)
                              ? "bg-zinc-800 text-zinc-400 hover:bg-zinc-700"
                              : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-[0_4px_12px_rgba(79,70,229,0.3)]"
                          }`}
                        >
                          {subscribedChannelIds.includes(selectedVideo.creatorId) ? "Subscribed" : "Subscribe"}
                        </button>
                      )}
                    </div>

                    {/* Likes / Saves metrics actions */}
                    <div className="flex items-center gap-2.5">
                      <button
                        onClick={() => handleToggleLike(selectedVideo.id)}
                        className={`flex items-center gap-1.5 font-bold text-xs px-4 py-2 rounded-xl transition duration-150 cursor-pointer border ${
                          likedVideoIds.includes(selectedVideo.id)
                            ? "bg-indigo-500/15 border-indigo-500/40 text-indigo-400"
                            : "bg-[#0c0c0c] border-white/5 hover:border-white/10 text-zinc-300"
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${likedVideoIds.includes(selectedVideo.id) ? "fill-current" : ""}`} />
                        <span>{likedVideoIds.includes(selectedVideo.id) ? "Liked" : "Like"}</span>
                      </button>

                      <button
                        onClick={() => handleToggleSave(selectedVideo.id)}
                        className={`flex items-center gap-1.5 font-bold text-xs px-4 py-2 rounded-xl transition duration-150 cursor-pointer border ${
                          savedVideoIds.includes(selectedVideo.id)
                            ? "bg-indigo-500/15 border-indigo-500/40 text-indigo-400"
                            : "bg-[#0c0c0c] border-white/5 hover:border-white/10 text-zinc-300"
                        }`}
                      >
                        <Clock className="w-4 h-4" />
                        <span>Watch Later</span>
                      </button>

                      <button
                        onClick={() => handleSummarizeVideo(selectedVideo.id)}
                        disabled={isSummarizing}
                        className={`flex items-center gap-1.5 font-extrabold text-xs px-4 py-2 rounded-xl transition duration-150 cursor-pointer border bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-500/15 border-none disabled:opacity-50 disabled:cursor-not-allowed`}
                      >
                        <Sparkles className="w-4 h-4 animate-pulse" />
                        <span>{isSummarizing ? "Summarizing..." : summaries[selectedVideo.id] ? "View AI Summary" : "AI Summarize"}</span>
                      </button>

                      <button
                        onClick={() => alert("Simulated video link copied to clipboard!")}
                        className="flex items-center justify-center p-2 rounded-xl bg-[#0c0c0c] border border-white/5 hover:border-white/10 text-zinc-300 hover:text-white cursor-pointer transition"
                        title="Share Broadcast link"
                      >
                        <Share2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* AI Video Summary Panel */}
                  <AnimatePresence>
                    {(isSummarizing || summaries[selectedVideo.id]) && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-indigo-950/15 border border-indigo-500/20 rounded-2xl p-5 space-y-3 relative overflow-hidden"
                      >
                        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500" />
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Sparkles className="w-4 h-4 text-indigo-400" />
                            <h3 className="text-xs font-extrabold text-indigo-300 uppercase tracking-wider font-mono">
                              AI Cognitive Video Summary
                            </h3>
                          </div>
                          <div className="flex items-center gap-2.5">
                            {summaries[selectedVideo.id] && (
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(summaries[selectedVideo.id]);
                                  triggerToast("Summary copied to clipboard!");
                                }}
                                className="text-[10px] font-bold font-mono px-2 py-1 rounded bg-indigo-950/40 hover:bg-indigo-900/40 text-indigo-300 transition cursor-pointer"
                              >
                                Copy
                              </button>
                            )}
                            <button
                              onClick={() => {
                                setSummaries(prev => {
                                  const copy = { ...prev };
                                  delete copy[selectedVideo.id];
                                  return copy;
                                });
                              }}
                              className="text-zinc-400 hover:text-zinc-200 text-xs font-bold cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        </div>

                        {isSummarizing ? (
                          <div className="py-6 flex flex-col items-center justify-center gap-3">
                            <div className="flex gap-1.5 items-center justify-center">
                              <span className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                              <span className="w-2 h-2 bg-purple-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                              <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" />
                            </div>
                            <p className="text-[11px] font-mono text-indigo-300/80 animate-pulse text-center">
                              Gemini is analyzing speech transcripts & synthesizing highlights...
                            </p>
                          </div>
                        ) : (
                          <div className="text-xs text-zinc-200 leading-relaxed prose prose-invert prose-xs max-w-none">
                            <ReactMarkdown>{summaries[selectedVideo.id]}</ReactMarkdown>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Collapsible video description box */}
                  <div className="bg-[#0c0c0c] border border-white/5 rounded-2xl p-4.5 space-y-2">
                    <div className="flex items-center justify-between text-xs font-mono font-bold text-zinc-400">
                      <span>{selectedVideo.views.toLocaleString()} views · {selectedVideo.createdAt}</span>
                      <span className="text-indigo-400">#{selectedVideo.category}</span>
                    </div>

                    <div className={`text-xs text-zinc-300 leading-relaxed whitespace-pre-line ${
                      !descriptionExpanded ? "line-clamp-3" : ""
                    }`}>
                      {selectedVideo.description}
                    </div>

                    {/* Expand/Collapse Trigger */}
                    <button
                      onClick={() => setDescriptionExpanded(!descriptionExpanded)}
                      className="text-[11px] font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 mt-2 cursor-pointer"
                    >
                      <span>{descriptionExpanded ? "Show less" : "Read description details"}</span>
                      {descriptionExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                </div>

                {/* High fidelity comments feed section */}
                <CommentsSection
                  videoId={selectedVideo.id}
                  userName={userChannel.name}
                  userAvatar={userChannel.avatar}
                  comments={comments[selectedVideo.id] || []}
                  onAddComment={handleAddComment}
                  onSimulateAISubmission={handleSimulateAISubmission}
                />

              </div>

              {/* Sidebar: Next Up list / Chat with AI Creator (Right column) */}
              <div className={`space-y-6 ${
                isTheatreMode
                  ? "lg:col-span-1 lg:col-start-3 lg:row-start-2"
                  : "lg:col-span-1 lg:col-start-3 lg:row-start-1 lg:row-span-2"
              }`}>
                
                {/* Segmented controls sidebar tab */}
                <div className="flex bg-[#0c0c0c] border border-white/5 p-1.5 rounded-xl gap-2">
                  <button
                    onClick={() => setWatchSidebarTab("next")}
                    className={`flex-1 text-center py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition cursor-pointer ${
                      watchSidebarTab === "next"
                        ? "bg-indigo-600 text-white shadow-[0_4px_12px_rgba(79,70,229,0.25)]"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    <span>Up Next</span>
                  </button>
                  <button
                    onClick={() => setWatchSidebarTab("chat")}
                    className={`flex-1 text-center py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      watchSidebarTab === "chat"
                        ? "bg-indigo-600 text-white shadow-[0_4px_12px_rgba(79,70,229,0.25)]"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Bot className="w-3.5 h-3.5" />
                    <span>Ask Creator</span>
                  </button>
                </div>

                {/* Sidebar Views */}
                {watchSidebarTab === "next" ? (
                  <div className="space-y-4">
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">
                      Recommended broadcasts
                    </p>
                    <div className="space-y-3.5">
                      {videos.filter(v => v.id !== selectedVideo.id).map((nextVideo) => (
                        <div
                          key={nextVideo.id}
                          onClick={() => handleWatchVideo(nextVideo)}
                          className="flex gap-3 group bg-[#0c0c0c] border border-white/5 rounded-xl p-2 cursor-pointer hover:border-indigo-500/30 transition duration-200"
                        >
                          <img 
                            src={nextVideo.thumbnailUrl} 
                            alt={nextVideo.title} 
                            className="w-24 aspect-video object-cover rounded-lg bg-zinc-950 flex-shrink-0"
                          />
                          <div className="min-w-0 text-left">
                            <h4 className="text-xs font-bold text-zinc-100 group-hover:text-indigo-400 line-clamp-2 leading-snug">
                              {nextVideo.title}
                            </h4>
                            <p className="text-[10px] text-zinc-400 font-semibold mt-1 truncate">{nextVideo.creatorName}</p>
                            <p className="text-[9px] text-zinc-500 font-mono mt-0.5">{nextVideo.duration}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <AICreatorChat
                    videoId={selectedVideo.id}
                    creatorName={selectedVideo.creatorName}
                    creatorAvatar={selectedVideo.creatorAvatar}
                  />
                )}

              </div>

            </div>
          )}

          {/* Render individual channels */}
          {activeTab.startsWith("channel_") && (
            <ChannelProfile
              channel={getChannelDetails(activeTab.replace("channel_", ""))}
              videos={videos}
              isSubscribed={subscribedChannelIds.includes(activeTab.replace("channel_", ""))}
              onToggleSubscribe={() => handleToggleSubscribe(activeTab.replace("channel_", ""))}
              onUpdateChannelDetails={handleUpdateUserChannel}
              onWatchVideo={handleWatchVideo}
            />
          )}

        </main>
      </div>

      {/* Floating Upload Modal */}
      {showUploadModal && (
        <UploadModal
          onClose={() => setShowUploadModal(false)}
          onUploadSuccess={handleUploadSuccess}
          creatorName={userChannel.name}
          creatorAvatar={userChannel.avatar}
        />
      )}

      {/* Floating Mini-Player */}
      <AnimatePresence>
        {activeTab !== "watch" && selectedVideo && miniPlayerActive && (
          <MiniPlayer
            video={selectedVideo}
            initialTime={miniPlayerTime}
            isPlaying={miniPlayerPlaying}
            onTimeUpdate={(time) => setMiniPlayerTime(time)}
            onClose={() => {
              setMiniPlayerActive(false);
              setSelectedVideo(null);
            }}
            onExpand={() => {
              setActiveTab("watch");
              setMiniPlayerActive(false);
            }}
          />
        )}
      </AnimatePresence>

      {/* Slide-Up Toast Overlay */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 20, x: "-50%" }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#0c0c0c]/90 border border-indigo-500/20 text-zinc-100 px-5 py-3 rounded-2xl shadow-[0_10px_35px_rgba(99,102,241,0.2)] flex items-center gap-3 text-xs font-bold tracking-wide backdrop-blur-md"
          >
            <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
