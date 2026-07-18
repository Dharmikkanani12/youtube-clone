/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Search, 
  Video, 
  Bell, 
  Menu, 
  Check, 
  Sparkles,
  User,
  LogOut,
  Sliders,
  Tv
} from "lucide-react";
import { Notification } from "../types";

interface NavbarProps {
  onToggleSidebar: () => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  onOpenUpload: () => void;
  notifications: Notification[];
  onMarkNotificationAsRead: (id: string) => void;
  onNavigateToChannel: () => void;
  channelName: string;
  channelAvatar: string;
}

export default function Navbar({
  onToggleSidebar,
  searchQuery,
  setSearchQuery,
  onOpenUpload,
  notifications,
  onMarkNotificationAsRead,
  onNavigateToChannel,
  channelName,
  channelAvatar
}: NavbarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="h-16 bg-[#0a0a0a]/80 border-b border-white/5 px-6 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md">
      
      {/* Left section: toggle button & responsive brand trigger */}
      <div className="flex items-center gap-4">
        <button 
          onClick={onToggleSidebar}
          className="p-1.5 hover:bg-white/5 rounded-lg text-zinc-300 transition duration-150 cursor-pointer"
          title="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>

      {/* Middle section: High-fidelity Search bar */}
      <div className="flex-1 max-w-xl mx-6">
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-400 group-focus-within:text-indigo-400 transition duration-150">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            placeholder="Search videos, creators, or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-full pl-10 pr-12 py-2 text-sm text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition duration-200"
          />
          <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
            <kbd className="hidden sm:inline-block font-sans text-[10px] font-bold bg-white/5 text-zinc-500 px-2 py-0.5 rounded border border-white/10">
              ⌘ K
            </kbd>
          </div>
        </div>
      </div>

      {/* Right section: Actions (Upload, Notifications, User Menu) */}
      <div className="flex items-center gap-4">
        {/* Create/Upload Button */}
        <button
          onClick={onOpenUpload}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2 rounded-full shadow-[0_4px_12px_rgba(79,70,229,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 cursor-pointer"
        >
          <Video className="w-4 h-4" />
          <span className="hidden sm:inline">Upload</span>
        </button>

        {/* Notifications Dropdown Trigger */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            className="p-2 hover:bg-white/5 rounded-full text-zinc-300 relative transition duration-150 cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 bg-indigo-600 text-[9px] font-extrabold text-white rounded-full flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-[#0a0a0a] border border-white/10 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden z-50 animate-fade-in">
              <div className="p-3 border-b border-white/5 flex items-center justify-between bg-zinc-950/85">
                <h3 className="font-bold text-xs tracking-wide text-zinc-200">NOTIFICATIONS</h3>
                <span className="text-[10px] bg-indigo-500/10 text-indigo-400 font-bold px-2 py-0.5 rounded-full">
                  {unreadCount} New
                </span>
              </div>
              <div className="max-h-64 overflow-y-auto divide-y divide-white/5">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-zinc-500 text-xs">
                    No notifications yet.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div 
                      key={n.id}
                      className={`p-3.5 hover:bg-white/5 flex gap-3 transition-colors duration-150 ${
                        !n.isRead ? "bg-indigo-500/5" : ""
                      }`}
                    >
                      {n.thumbnail ? (
                        <img 
                          src={n.thumbnail} 
                          alt="video thumbnail" 
                          className="w-10 h-7 object-cover rounded bg-[#050505] flex-shrink-0 border border-white/5"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-indigo-500/10 text-indigo-400 flex items-center justify-center flex-shrink-0 text-xs font-bold">
                          <Tv className="w-4 h-4" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-zinc-200 leading-snug">
                          {n.title}
                        </p>
                        <p className="text-[10px] text-zinc-400 truncate mt-0.5">
                          {n.message}
                        </p>
                        <div className="flex items-center justify-between mt-1.5">
                          <span className="text-[9px] text-zinc-500 font-mono">
                            {n.createdAt}
                          </span>
                          {!n.isRead && (
                            <button
                              onClick={() => onMarkNotificationAsRead(n.id)}
                              className="text-[10px] text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Check className="w-3 h-3" /> Dismiss
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Card and Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-violet-500 p-0.5 flex items-center justify-center cursor-pointer hover:shadow-[0_0_15px_rgba(99,102,241,0.5)] transition-all duration-150"
            title="Channel Menu"
          >
            <div className="w-full h-full rounded-full bg-[#050505] flex items-center justify-center text-xs font-extrabold text-zinc-200 uppercase">
              {channelAvatar}
            </div>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-3 w-56 bg-[#0a0a0a] border border-white/10 rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden z-50 animate-fade-in">
              <div className="p-4 border-b border-white/5 bg-zinc-950/85">
                <p className="text-xs text-zinc-400 font-semibold uppercase tracking-widest">Signed In As</p>
                <p className="font-extrabold text-sm text-zinc-100 truncate mt-1">{channelName}</p>
                <div className="flex items-center gap-1.5 mt-2 text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full w-max font-bold border border-indigo-950/30">
                  <Sparkles className="w-3 h-3 text-amber-400" /> Creator Account
                </div>
              </div>
              <div className="p-1.5 space-y-0.5">
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    onNavigateToChannel();
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-zinc-300 hover:bg-white/5 hover:text-white transition duration-150 cursor-pointer"
                >
                  <User className="w-4 h-4 text-zinc-400" />
                  Your Channel Hub
                </button>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    alert("Account preferences & Studio metrics loaded!");
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-zinc-300 hover:bg-white/5 hover:text-white transition duration-150 cursor-pointer"
                >
                  <Sliders className="w-4 h-4 text-zinc-400" />
                  Creator Studio Config
                </button>
                <div className="border-t border-white/5 my-1"></div>
                <button
                  onClick={() => {
                    setShowProfileMenu(false);
                    alert("Signed out successfully (Simulated)");
                  }}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-semibold text-indigo-400 hover:bg-indigo-950/10 transition duration-150 cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

    </header>
  );
}
