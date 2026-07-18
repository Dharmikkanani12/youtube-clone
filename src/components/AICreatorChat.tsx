/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Bot, Send, Loader2, Sparkles, HelpCircle } from "lucide-react";

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

interface AICreatorChatProps {
  videoId: string;
  creatorName: string;
  creatorAvatar: string;
}

export default function AICreatorChat({
  videoId,
  creatorName,
  creatorAvatar
}: AICreatorChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize greeting on video change
  useEffect(() => {
    setMessages([
      {
        role: "model",
        text: `Hey there! I'm the AI persona of ${creatorName}. Glad you watched my video! Feel free to ask me anything about the content, behind-the-scenes details, or tutorials, and I'll answer you directly! 🎬✨`
      }
    ]);
  }, [videoId, creatorName]);

  // Auto scroll to bottom
  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg = input.trim();
    setInput("");
    
    // Optimistically add user message
    const updatedMsgs = [...messages, { role: "user", text: userMsg } as ChatMessage];
    setMessages(updatedMsgs);
    setIsLoading(true);

    try {
      const response = await fetch(`/api/videos/${videoId}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chatHistory: updatedMsgs.slice(0, -1), // send previous messages
          userMessage: userMsg
        })
      });
      const data = await response.json();
      
      setMessages((prev) => [
        ...prev,
        { role: "model", text: data.text || "Thanks for your comment! I'm always looking to improve!" }
      ]);
    } catch (error) {
      console.error("Creator Chat failed:", error);
      setMessages((prev) => [
        ...prev,
        { role: "model", text: "Ah, my stream connection dropped. Ask me again in a second!" }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const sampleQuestions = [
    "What gear did you use?",
    "Behind-the-scenes breakdown?",
    "Advice for beginners?"
  ];

  const triggerSampleQuestion = (q: string) => {
    if (isLoading) return;
    setInput(q);
  };

  return (
    <div className="flex flex-col h-full min-h-[420px] bg-[#0a0a0a] border border-white/5 rounded-xl overflow-hidden shadow-2xl">
      
      {/* Header */}
      <div className="p-4 bg-[#0c0c0c] border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-black uppercase border border-white/10">
            {creatorAvatar}
          </div>
          <div>
            <h4 className="text-xs font-bold text-zinc-100 flex items-center gap-1">
              Ask {creatorName}
              <span className="text-[9px] bg-indigo-500/10 text-indigo-400 font-extrabold px-1.5 py-0.5 rounded border border-indigo-950/30 flex items-center gap-0.5">
                <Bot className="w-2.5 h-2.5" /> AI COPILOT
              </span>
            </h4>
            <p className="text-[10px] text-zinc-400">Generates instant creator answers</p>
          </div>
        </div>
        <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
      </div>

      {/* Messages viewport */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-h-[350px]">
        {messages.map((msg, idx) => {
          const isUser = msg.role === "user";
          return (
            <div 
              key={idx} 
              className={`flex items-start gap-2.5 animate-fade-in ${
                isUser ? "flex-row-reverse" : "flex-row"
              }`}
            >
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-extrabold uppercase flex-shrink-0 text-white ${
                isUser ? "bg-indigo-600 border border-indigo-400/20" : "bg-zinc-800 border border-white/10"
              }`}>
                {isUser ? "ME" : creatorAvatar}
              </div>
              <div className={`max-w-[80%] rounded-xl p-3 text-xs leading-relaxed ${
                isUser 
                  ? "bg-indigo-600 text-white rounded-tr-none shadow-[0_4px_12px_rgba(79,70,229,0.15)]" 
                  : "bg-[#0c0c0c] border border-white/5 text-zinc-200 rounded-tl-none"
              }`}>
                {msg.text}
              </div>
            </div>
          );
        })}
        {isLoading && (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] text-zinc-400 border border-white/10">
              {creatorAvatar}
            </div>
            <div className="bg-[#0c0c0c] border border-white/5 rounded-xl rounded-tl-none p-3 text-xs text-zinc-400 flex items-center gap-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
              <span>Thinking back...</span>
            </div>
          </div>
        )}
        <div ref={scrollRef}></div>
      </div>

      {/* Suggestions and form input */}
      <div className="p-3 bg-[#0c0c0c] border-t border-white/5 space-y-3">
        {/* Sample Question Tags */}
        {messages.length <= 2 && (
          <div className="flex flex-wrap gap-1.5 items-center">
            <HelpCircle className="w-3 h-3 text-zinc-500" />
            {sampleQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => triggerSampleQuestion(q)}
                disabled={isLoading}
                className="text-[10px] font-semibold bg-[#050505] border border-white/5 hover:border-white/15 text-zinc-300 px-2 py-1 rounded-full cursor-pointer transition"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input box */}
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            placeholder={`Ask ${creatorName} something...`}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={isLoading}
            className="flex-1 bg-[#050505] border border-white/10 rounded-lg px-3 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="p-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-lg transition flex items-center justify-center flex-shrink-0 cursor-pointer shadow-lg"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

    </div>
  );
}
