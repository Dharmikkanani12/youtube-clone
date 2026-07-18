/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { MessageSquare, ThumbsUp, Send, Sparkles, Loader2 } from "lucide-react";
import { Comment } from "../types";

interface CommentsSectionProps {
  videoId: string;
  userName: string;
  userAvatar: string;
  comments: Comment[];
  onAddComment: (comment: Comment) => void;
  onSimulateAISubmission: (comment: Comment) => void;
}

export default function CommentsSection({
  videoId,
  userName,
  userAvatar,
  comments,
  onAddComment,
  onSimulateAISubmission
}: CommentsSectionProps) {
  const [newCommentText, setNewCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [activeComments, setActiveComments] = useState<Comment[]>([]);

  // Keep internal list in sync with props
  useEffect(() => {
    setActiveComments(comments);
  }, [comments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const response = await fetch(`/api/videos/${videoId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userName,
          userAvatar,
          text: newCommentText.trim()
        })
      });
      const data = await response.json();
      onAddComment(data);
      setNewCommentText("");
    } catch (err) {
      console.error("Error posting comment:", err);
      alert("Could not publish comment. Try again!");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Generate an AI simulated fan comment instantly!
  const handleAICommentSimulation = async () => {
    if (isGeneratingAI) return;
    setIsGeneratingAI(true);
    try {
      const response = await fetch(`/api/videos/${videoId}/ai-reply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      const data = await response.json();
      onSimulateAISubmission(data);
    } catch (err) {
      console.error("Error generating AI reply:", err);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Simulator CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-white/5 pb-4">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="w-5 h-5 text-indigo-400" />
          <h3 className="font-bold text-zinc-100 text-sm">
            COMMENTS ({activeComments.length})
          </h3>
        </div>

        {/* AI Audience Simulator CTA */}
        <button
          onClick={handleAICommentSimulation}
          disabled={isGeneratingAI}
          className="flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-[0_4px_12px_rgba(79,70,229,0.3)] transition cursor-pointer"
          title="Simulate a random viewer reacting to this video using Gemini"
        >
          {isGeneratingAI ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Analyzing Video...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              <span>Simulate AI Audience reaction</span>
            </>
          )}
        </button>
      </div>

      {/* Post a Comment Form */}
      <form onSubmit={handleSubmit} className="flex gap-4 items-start bg-white/3 p-4 rounded-xl border border-white/5">
        <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-xs font-extrabold text-white uppercase flex-shrink-0 shadow border border-white/10">
          {userAvatar}
        </div>
        <div className="flex-1 space-y-3">
          <textarea
            placeholder="Add a public comment or suggestion..."
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            rows={2}
            className="w-full bg-[#050505] border border-white/10 rounded-lg p-3 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/50 transition duration-150 resize-none"
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!newCommentText.trim() || isSubmitting}
              className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white font-bold text-xs px-4 py-2 rounded-lg transition shadow-md cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Comment
            </button>
          </div>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-4">
        {activeComments.length === 0 ? (
          <p className="text-xs text-zinc-500 text-center py-6 italic">
            No comments yet. Be the first to start the conversation!
          </p>
        ) : (
          activeComments.map((comment) => (
            <div 
              key={comment.id}
              className={`p-4 rounded-xl border flex gap-4 transition duration-200 animate-fade-in ${
                comment.isAISimulatedReply 
                  ? "bg-indigo-950/10 border-indigo-500/10" 
                  : "bg-[#0c0c0c] border-white/5"
              }`}
            >
              {/* Commenter Avatar */}
              <div className={`w-8.5 h-8.5 rounded-full flex items-center justify-center text-xs font-black uppercase flex-shrink-0 text-white shadow-inner ${
                comment.isAISimulatedReply 
                  ? "bg-indigo-600 border border-indigo-400/20" 
                  : "bg-zinc-800 border border-white/5"
              }`}>
                {comment.userAvatar}
              </div>

              {/* Comment Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-xs font-bold ${
                    comment.isAISimulatedReply ? "text-indigo-400" : "text-zinc-200"
                  }`}>
                    {comment.userName}
                  </span>
                  
                  {comment.isAISimulatedReply && (
                    <span className="text-[9px] bg-indigo-500/15 text-indigo-400 font-extrabold px-1.5 py-0.5 rounded-full border border-indigo-500/30">
                      AI AUDIENCE
                    </span>
                  )}

                  <span className="text-[10px] text-zinc-500 font-medium">
                    {comment.createdAt}
                  </span>
                </div>

                <p className="text-xs text-zinc-300 mt-2 leading-relaxed whitespace-pre-line">
                  {comment.text}
                </p>

                {/* Like Count */}
                <div className="flex items-center gap-4 mt-3">
                  <button className="flex items-center gap-1.5 text-[10px] text-zinc-500 hover:text-indigo-400 transition cursor-pointer font-bold">
                    <ThumbsUp className="w-3.5 h-3.5" />
                    {comment.likes}
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

    </div>
  );
}
