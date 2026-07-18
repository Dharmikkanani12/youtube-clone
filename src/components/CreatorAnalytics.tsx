/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import {
  TrendingUp,
  Users,
  Eye,
  Heart,
  Share2,
  MessageSquare,
  Sparkles,
  Zap,
  Award,
  Activity,
  Clock,
  RefreshCw,
  ArrowUpRight,
  Filter,
  Flame,
  MousePointerClick
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  LineChart,
  Line,
  Cell,
  PieChart,
  Pie,
  Legend
} from "recharts";
import { Video as VideoType, ShortVideo, Channel } from "../types";

interface CreatorAnalyticsProps {
  videos: VideoType[];
  shorts: ShortVideo[];
  userChannel: Channel;
}

export default function CreatorAnalytics({
  videos,
  shorts,
  userChannel
}: CreatorAnalyticsProps) {
  // Time range state
  const [timeRange, setTimeRange] = useState<"7d" | "30d" | "3m" | "1y">("30d");
  // Top videos metric filter
  const [topVideosMetric, setTopVideosMetric] = useState<"views" | "likes">("views");
  // Boost simulation state
  const [isBoosting, setIsBoosting] = useState(false);
  const [boostMultiplier, setBoostMultiplier] = useState(1.0);
  const [boostLogs, setBoostLogs] = useState<string[]>([]);

  // 1. DYNAMICALLY COMPILE CHANNEL STATS
  // Filter for user-uploaded videos or generic fallback baseline if they haven't uploaded any yet.
  const userUploadedVideos = useMemo(() => {
    return videos.filter(v => v.creatorId === "user_channel" || v.creatorName.includes("(AI"));
  }, [videos]);

  const defaultTopVideos = useMemo(() => {
    // If user has uploaded videos, merge them with a baseline of high-performing conceptual videos
    const baseVideos = [
      { id: "base1", title: "Neon Cyberpunk 1970s Loop", views: 42500, likes: 3120, duration: "00:15" },
      { id: "base2", title: "Lofi Rain Beats (Generative)", views: 28900, likes: 2450, duration: "00:10" },
      { id: "base3", title: "Cinematic Roadtrip FX Remaster", views: 18400, likes: 1890, duration: "00:15" },
      { id: "base4", title: "Retro Anamorphic Flare Test", views: 12500, likes: 980, duration: "00:05" },
    ];

    const userVidsMapped = userUploadedVideos.map((v, index) => ({
      id: v.id,
      title: v.title.length > 25 ? `${v.title.slice(0, 22)}...` : v.title,
      // Dynamic simulated views if freshly uploaded
      views: v.views || Math.floor(2500 + Math.random() * 5000),
      likes: v.likes || Math.floor(200 + Math.random() * 400),
      duration: v.duration
    }));

    return [...userVidsMapped, ...baseVideos].sort((a, b) => b[topVideosMetric] - a[topVideosMetric]);
  }, [userUploadedVideos, topVideosMetric]);

  // Aggregate stats
  const totalViews = useMemo(() => {
    const defaultViews = defaultTopVideos.reduce((acc, curr) => acc + curr.views, 0);
    return Math.floor(defaultViews * boostMultiplier);
  }, [defaultTopVideos, boostMultiplier]);

  const totalLikes = useMemo(() => {
    const defaultLikes = defaultTopVideos.reduce((acc, curr) => acc + curr.likes, 0);
    return Math.floor(defaultLikes * boostMultiplier);
  }, [defaultTopVideos, boostMultiplier]);

  const totalSubs = useMemo(() => {
    // Real subscribers count or a baseline sandbox count
    const baseSubs = userChannel.subscribers > 0 ? userChannel.subscribers : 14250;
    return Math.floor(baseSubs * boostMultiplier);
  }, [userChannel.subscribers, boostMultiplier]);

  // 2. GENERATE HISTORICAL TIME SERIES DATA FOR CHARTS
  // Subscriber growth & daily views mapping
  const timeSeriesData = useMemo(() => {
    const daysCount = timeRange === "7d" ? 7 : timeRange === "30d" ? 30 : timeRange === "3m" ? 90 : 365;
    const data = [];
    let currentSub = totalSubs - (daysCount * 12 * boostMultiplier); // Backtrack subscriber growth
    
    // Setup date strings helper
    const now = new Date();
    for (let i = daysCount; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      
      const dateString = d.toLocaleDateString("en-US", {
        month: "short",
        day: daysCount <= 30 ? "numeric" : undefined,
        year: daysCount > 90 ? "2-digit" : undefined
      });

      // Growth formulas
      const dailySubGain = Math.floor((15 + Math.random() * 10) * boostMultiplier);
      currentSub += dailySubGain;

      const dailyViews = Math.floor((1200 + Math.sin(i / 3) * 400 + Math.random() * 300) * boostMultiplier);
      const engagementScore = Math.floor((120 + Math.sin(i / 4) * 40 + Math.random() * 20) * boostMultiplier);

      data.push({
        name: dateString,
        subscribers: currentSub,
        views: dailyViews,
        engagement: engagementScore,
        likes: Math.floor(dailyViews * 0.08)
      });
    }
    return data;
  }, [timeRange, totalSubs, boostMultiplier]);

  // Engagement Distribution (Pie chart sources)
  const trafficSourceData = useMemo(() => {
    return [
      { name: "AI Studio Discovery", value: Math.floor(45 * boostMultiplier), color: "#6366f1" },
      { name: "Direct Shares", value: Math.floor(25 * boostMultiplier), color: "#ec4899" },
      { name: "Algorithmic Feed", value: Math.floor(20 * boostMultiplier), color: "#3b82f6" },
      { name: "External Search", value: Math.floor(10 * boostMultiplier), color: "#10b981" }
    ];
  }, [boostMultiplier]);

  // Trigger engagement boosting simulator
  const handleSimulateBoost = () => {
    if (isBoosting) return;
    setIsBoosting(true);
    setBoostLogs([]);

    const steps = [
      "Optimizing video metadata keywords using Gemini...",
      "Analyzing trending soundwaves and audio blueprints...",
      "Simulating algorithmic loop recommendations...",
      "Injecting AI micro-engagement pathways...",
      "Live traffic spikes registered (+25% viewer projection)...",
      "Campaign complete! Growth multipliers applied."
    ];

    let index = 0;
    const interval = setInterval(() => {
      if (index < steps.length) {
        setBoostLogs(prev => [...prev, steps[index]]);
        index++;
      } else {
        clearInterval(interval);
        setBoostMultiplier(prev => parseFloat((prev + 0.15 + Math.random() * 0.1).toFixed(2)));
        setIsBoosting(false);
      }
    }, 600);
  };

  const handleResetBoost = () => {
    setBoostMultiplier(1.0);
    setBoostLogs([]);
  };

  return (
    <div className="space-y-6">
      
      {/* Header section with Stats filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#0a0a0a] border border-white/5 p-4 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-600/10 p-2.5 rounded-xl border border-indigo-500/25">
            <Activity className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h3 className="text-base font-black text-white flex items-center gap-2">
              Creator Insights & Live Analytics
              <span className="text-[9px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full uppercase border border-indigo-500/20 font-mono">
                Live Sync
              </span>
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Visualize organic channels, performance coefficients, and demographic reach
            </p>
          </div>
        </div>

        {/* Time filters */}
        <div className="flex items-center gap-1.5 self-start md:self-center">
          <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider flex items-center gap-1 mr-1">
            <Filter className="w-3 h-3 text-zinc-500" />
            Time Horizon:
          </span>
          {[
            { id: "7d", label: "7D" },
            { id: "30d", label: "30D" },
            { id: "3m", label: "3M" },
            { id: "1y", label: "1Y" }
          ].map((range) => (
            <button
              key={range.id}
              onClick={() => setTimeRange(range.id as any)}
              className={`px-3 py-1.5 text-[11px] font-black rounded-lg transition-all cursor-pointer ${
                timeRange === range.id
                  ? "bg-indigo-600 text-white font-black"
                  : "bg-[#050505] border border-white/5 text-zinc-400 hover:text-white"
              }`}
            >
              {range.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Subscribers */}
        <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-4 space-y-2 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase text-zinc-500 tracking-wider">Subscribers</span>
            <Users className="w-4 h-4 text-indigo-400" />
          </div>
          <div>
            <h4 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {totalSubs.toLocaleString()}
            </h4>
            <span className="text-[10px] text-emerald-400 font-extrabold flex items-center gap-0.5 mt-0.5">
              <TrendingUp className="w-3 h-3" />
              +{(14 * boostMultiplier).toFixed(1)}% MoM
            </span>
          </div>
          {/* Subtle design accent */}
          <div className="absolute -bottom-6 -right-6 w-16 h-16 bg-indigo-500/5 rounded-full blur-xl group-hover:bg-indigo-500/10 transition-all duration-300" />
        </div>

        {/* Card 2: Views */}
        <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-4 space-y-2 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase text-zinc-500 tracking-wider">Total Video Views</span>
            <Eye className="w-4 h-4 text-pink-400" />
          </div>
          <div>
            <h4 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {totalViews.toLocaleString()}
            </h4>
            <span className="text-[10px] text-emerald-400 font-extrabold flex items-center gap-0.5 mt-0.5">
              <TrendingUp className="w-3 h-3" />
              +{(8.2 * boostMultiplier).toFixed(1)}% MoM
            </span>
          </div>
          <div className="absolute -bottom-6 -right-6 w-16 h-16 bg-pink-500/5 rounded-full blur-xl group-hover:bg-pink-500/10 transition-all duration-300" />
        </div>

        {/* Card 3: Likes / Engagement */}
        <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-4 space-y-2 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase text-zinc-500 tracking-wider">Organic Likes</span>
            <Heart className="w-4 h-4 text-rose-400" />
          </div>
          <div>
            <h4 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {totalLikes.toLocaleString()}
            </h4>
            <span className="text-[10px] text-emerald-400 font-extrabold flex items-center gap-0.5 mt-0.5">
              <TrendingUp className="w-3 h-3" />
              +{(12.4 * boostMultiplier).toFixed(1)}% MoM
            </span>
          </div>
          <div className="absolute -bottom-6 -right-6 w-16 h-16 bg-rose-500/5 rounded-full blur-xl group-hover:bg-rose-500/10 transition-all duration-300" />
        </div>

        {/* Card 4: AI Creative Factor */}
        <div className="bg-[#0a0a0a] border border-white/5 rounded-2xl p-4 space-y-2 relative overflow-hidden group">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold uppercase text-zinc-500 tracking-wider">AI Asset Factor</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
          </div>
          <div>
            <h4 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              +{(28.5 * boostMultiplier).toFixed(1)}%
            </h4>
            <span className="text-[10px] text-indigo-400 font-extrabold flex items-center gap-0.5 mt-0.5 animate-pulse">
              <Zap className="w-3 h-3 text-amber-400" />
              {userUploadedVideos.length} AI Drafts Synthesized
            </span>
          </div>
          <div className="absolute -bottom-6 -right-6 w-16 h-16 bg-amber-500/5 rounded-full blur-xl group-hover:bg-amber-500/10 transition-all duration-300" />
        </div>

      </div>

      {/* Primary Chart: Subscriber Growth & Daily Views */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Subscriber Growth Chart Block */}
        <div className="lg:col-span-8 bg-[#0a0a0a] border border-white/5 p-5 rounded-2xl space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-black text-zinc-100 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-indigo-400" />
                Subscriber Trend Line & Trajectory
              </h4>
              <p className="text-[10px] text-zinc-400">Continuous audience accumulation patterns over the chosen window</p>
            </div>
            <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded border border-indigo-500/20 font-mono">
              Net Positive
            </span>
          </div>

          <div className="h-[280px] w-full text-[10px] font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={timeSeriesData}
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorSubs" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.3} />
                <XAxis 
                  dataKey="name" 
                  stroke="#6b7280" 
                  tickLine={false}
                />
                <YAxis 
                  stroke="#6b7280" 
                  tickLine={false}
                  domain={["auto", "auto"]}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0d0d12",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "12px",
                    color: "#fff",
                    fontFamily: "monospace",
                    fontSize: "11px"
                  }}
                  itemStyle={{ color: "#a5b4fc" }}
                />
                <Area 
                  type="monotone" 
                  dataKey="subscribers" 
                  stroke="#6366f1" 
                  strokeWidth={2.5}
                  fillOpacity={1} 
                  fill="url(#colorSubs)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dynamic Engagement Traffic Share */}
        <div className="lg:col-span-4 bg-[#0a0a0a] border border-white/5 p-5 rounded-2xl flex flex-col justify-between shadow-xl">
          <div className="space-y-1">
            <h4 className="text-sm font-black text-zinc-100 flex items-center gap-1.5">
              <Share2 className="w-4 h-4 text-pink-400" />
              Traffic Composition
            </h4>
            <p className="text-[10px] text-zinc-400">Discovery channels and referral allocations</p>
          </div>

          {/* Pie Chart visual */}
          <div className="h-[180px] relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={trafficSourceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {trafficSourceData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0d0d12",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: "8px",
                    fontSize: "10px",
                    fontFamily: "monospace"
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Middle Badge overlay */}
            <div className="absolute text-center">
              <p className="text-[9px] uppercase font-bold text-zinc-500">Peak Vibe</p>
              <p className="text-sm font-black text-white">45%</p>
              <p className="text-[8px] text-zinc-400 font-mono">AI Studio</p>
            </div>
          </div>

          {/* Source legends */}
          <div className="space-y-1.5 pt-2 border-t border-white/5">
            {trafficSourceData.map((source, idx) => (
              <div key={idx} className="flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1.5 text-zinc-300">
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: source.color }} />
                  <span>{source.name}</span>
                </div>
                <span className="font-mono font-bold text-zinc-400">{source.value}%</span>
              </div>
            ))}
          </div>

        </div>

      </div>

      {/* Row 2: Top Videos Trends (Interactive Metrics toggle) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Top Performing videos Bar Chart */}
        <div className="lg:col-span-7 bg-[#0a0a0a] border border-white/5 p-5 rounded-2xl space-y-4 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-black text-zinc-100 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-400" />
                High-Performance Broadcast Trends
              </h4>
              <p className="text-[10px] text-zinc-400">Top-performing broadcasts graded by views or likes</p>
            </div>

            {/* Metrics switcher */}
            <div className="flex bg-[#050505] border border-white/5 p-1 rounded-lg self-start">
              <button
                onClick={() => setTopVideosMetric("views")}
                className={`px-3 py-1 text-[10px] font-black uppercase rounded-md transition-all cursor-pointer ${
                  topVideosMetric === "views"
                    ? "bg-indigo-600/20 text-indigo-400 font-black border border-indigo-500/20"
                    : "text-zinc-500 hover:text-white"
                }`}
              >
                Views
              </button>
              <button
                onClick={() => setTopVideosMetric("likes")}
                className={`px-3 py-1 text-[10px] font-black uppercase rounded-md transition-all cursor-pointer ${
                  topVideosMetric === "likes"
                    ? "bg-indigo-600/20 text-indigo-400 font-black border border-indigo-500/20"
                    : "text-zinc-500 hover:text-white"
                }`}
              >
                Likes
              </button>
            </div>
          </div>

          {/* Bar Chart visual */}
          <div className="h-[240px] w-full text-[10px] font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={defaultTopVideos}
                layout="vertical"
                margin={{ top: 5, right: 10, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" opacity={0.2} horizontal={false} />
                <XAxis type="number" stroke="#6b7280" tickLine={false} />
                <YAxis dataKey="title" type="category" stroke="#6b7280" width={110} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#0d0d12",
                    border: "1px solid rgba(255,255,255,0.08)",
                    color: "#fff",
                    fontFamily: "monospace"
                  }}
                />
                <Bar 
                  dataKey={topVideosMetric} 
                  fill={topVideosMetric === "views" ? "#ec4899" : "#6366f1"} 
                  radius={[0, 4, 4, 0]}
                  barSize={16}
                >
                  {defaultTopVideos.map((entry, index) => (
                    <Cell 
                      key={`cell-${index}`} 
                      fill={index === 0 ? (topVideosMetric === "views" ? "#f43f5e" : "#4f46e5") : (topVideosMetric === "views" ? "#ec4899" : "#6366f1")}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Dynamic Engagement Metrics & Optimizer Simulator */}
        <div className="lg:col-span-5 bg-[#0a0a0a] border border-white/5 p-5 rounded-2xl flex flex-col justify-between shadow-xl space-y-4">
          <div className="space-y-1">
            <h4 className="text-sm font-black text-zinc-100 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-400" />
              Algorithmic Campaign Booster
            </h4>
            <p className="text-[10px] text-zinc-400">Optimize and amplify channel recommendations dynamically</p>
          </div>

          {/* Stats Breakdown */}
          <div className="grid grid-cols-2 gap-3 py-1">
            <div className="bg-[#050505] p-3 rounded-xl border border-white/5 text-left">
              <p className="text-[9px] uppercase font-bold text-zinc-500">Engagement Coefficient</p>
              <p className="text-base font-black text-white mt-1">{(8.4 * boostMultiplier).toFixed(2)}%</p>
              <p className="text-[8px] text-emerald-400 font-mono mt-0.5">High Stability</p>
            </div>
            <div className="bg-[#050505] p-3 rounded-xl border border-white/5 text-left">
              <p className="text-[9px] uppercase font-bold text-zinc-500">Boost Multiplier</p>
              <p className="text-base font-black text-amber-400 mt-1">{boostMultiplier.toFixed(2)}x</p>
              <p className="text-[8px] text-indigo-400 font-mono mt-0.5">{boostMultiplier > 1.0 ? "AI Campaign Active" : "Baseline"}</p>
            </div>
          </div>

          {/* Interactive button to trigger boost simulations */}
          <div className="space-y-3">
            <div className="flex gap-2">
              <button
                onClick={handleSimulateBoost}
                disabled={isBoosting}
                className="flex-1 flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-black text-[11px] py-2.5 rounded-xl transition-all cursor-pointer shadow-lg"
              >
                {isBoosting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-white" />
                    <span>Amplifying...</span>
                  </>
                ) : (
                  <>
                    <Flame className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                    <span>Run AI Loop Optimizer</span>
                  </>
                )}
              </button>

              {boostMultiplier > 1.0 && (
                <button
                  onClick={handleResetBoost}
                  className="px-3 bg-zinc-900 border border-white/5 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-xl text-xs transition"
                  title="Reset metrics"
                >
                  Reset
                </button>
              )}
            </div>

            {/* Sim Logs Container */}
            <div className="bg-[#050505] border border-white/5 rounded-xl p-3 h-[90px] overflow-y-auto text-left">
              {boostLogs.length === 0 ? (
                <p className="text-[10px] text-zinc-500 font-mono italic leading-relaxed">
                  Ready to amplify. Launch the loop optimizer to test metadata-enhanced viewer flow spikes on the current charts!
                </p>
              ) : (
                <div className="space-y-1 font-mono text-[9px]">
                  {boostLogs.map((log, idx) => (
                    <p key={idx} className={idx === boostLogs.length - 1 ? "text-indigo-400 font-bold" : "text-zinc-500"}>
                      ⚡ [Boost] {log}
                    </p>
                  ))}
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
