/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { 
  Home, 
  Tv, 
  History, 
  Heart, 
  Clock, 
  Film,
  Library,
  Flame,
  Sparkles,
  Award
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  subscribedChannels: { id: string; name: string; avatar: string }[];
  isCollapsed: boolean;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  subscribedChannels, 
  isCollapsed 
}: SidebarProps) {
  
  const mainNav = [
    { id: "home", label: "Home", icon: Home },
    { id: "shorts", label: "Clips", icon: Flame },
    { id: "subscriptions", label: "Subscriptions", icon: Tv },
    { id: "ai-creator", label: "AI Studio", icon: Sparkles },
  ];

  const personalNav = [
    { id: "library", label: "Library", icon: Library },
    { id: "history", label: "History", icon: History },
    { id: "liked", label: "Liked Videos", icon: Heart },
    { id: "watchlater", label: "Watch Later", icon: Clock },
  ];

  return (
    <aside 
      id="sidebar"
      className={`${
        isCollapsed ? "w-16" : "w-64"
      } bg-[#080808] border-r border-white/5 flex-none flex flex-col h-screen sticky top-0 transition-all duration-300 overflow-y-auto overflow-x-hidden`}
    >
      {/* Brand logo (only if not collapsed) */}
      <div className="h-16 flex items-center px-4 border-b border-white/5">
        <button 
          onClick={() => setActiveTab("home")} 
          className="flex items-center gap-3 font-extrabold text-lg text-indigo-400 tracking-tight cursor-pointer hover:opacity-90 animate-fade-in"
        >
          <span className="bg-gradient-to-br from-indigo-600 to-violet-500 text-white rounded-lg p-1.5 flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.5)]">
            <Film className="w-5 h-5" />
          </span>
          {!isCollapsed && (
            <span className="text-white font-sans font-bold text-xl tracking-tight">
              Stream<span className="text-indigo-400">Flow</span>
            </span>
          )}
        </button>
      </div>

      {/* Main Navigation */}
      <div className="p-3 space-y-1">
        {mainNav.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer ${
                isActive 
                  ? "bg-indigo-400/10 text-indigo-400 border-l-2 border-indigo-500 pl-2.5" 
                  : "text-zinc-400 hover:bg-white/5 hover:text-white"
              }`}
              title={item.label}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </div>

      <div className="border-t border-white/5 my-2"></div>

      {/* Library/Personal Navigation */}
      <div className="p-3 space-y-1">
        {!isCollapsed && (
          <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest px-3 mb-2">
            You
          </p>
        )}
        {personalNav.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-4 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer ${
                isActive 
                  ? "bg-indigo-400/10 text-indigo-400 border-l-2 border-indigo-500 pl-2.5" 
                  : "text-zinc-400 hover:bg-white/5 hover:text-white"
              }`}
              title={item.label}
            >
              <Icon className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </div>

      <div className="border-t border-white/5 my-2"></div>

      {/* Subscriptions */}
      <div className="p-3 flex-1">
        {!isCollapsed && (
          <>
            <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest px-3 mb-3">
              Subscriptions
            </p>
            {subscribedChannels.length === 0 ? (
              <p className="text-xs text-zinc-500 px-3 italic">No subscriptions yet</p>
            ) : (
              <div className="space-y-1">
                {subscribedChannels.map((channel) => (
                  <button
                    key={channel.id}
                    onClick={() => setActiveTab(`channel_${channel.id}`)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-zinc-300 hover:bg-white/5 hover:text-white transition duration-150 cursor-pointer text-left"
                  >
                    <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-[10px] font-bold text-white uppercase shadow">
                      {channel.avatar}
                    </div>
                    <span className="truncate">{channel.name}</span>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Premium Upgrade CTA card */}
      {!isCollapsed && (
        <div className="p-4 m-3 bg-[#0a0a0a] rounded-xl border border-white/5 shadow-[0_8px_30px_rgb(0,0,0,0.4)] relative overflow-hidden">
          <div className="absolute -right-8 -bottom-8 w-20 h-20 bg-indigo-600/10 rounded-full blur-xl"></div>
          <Sparkles className="w-5 h-5 text-indigo-400 mb-2" />
          <h4 className="text-xs font-bold text-white mb-1">Upgrade to Premium</h4>
          <p className="text-[10px] text-zinc-400 leading-relaxed mb-3">
            Ad-free videos, background playback, and AI tools access.
          </p>
          <button className="w-full bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold py-1.5 rounded-lg transition-all shadow-[0_4px_12px_rgba(79,70,229,0.3)] cursor-pointer">
            Explore Premium
          </button>
        </div>
      )}
    </aside>
  );
}
