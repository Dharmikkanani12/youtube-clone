/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Initialize Google Gemini API securely on the server-side
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

app.use(express.json({ limit: "10mb" }));

// In-Memory Database
const videos = [
  {
    id: "v1",
    title: "The Art of Creative Coding: Sintel VFX Masterclass",
    description: "In this comprehensive visual arts masterclass, we dive deep into advanced rendering pipelines, custom shader builds, and how we leveraged open-source assets from Blender Foundation to create cinematic-grade visuals.\n\n### What We Cover:\n1. Setting up the VFX pipeline\n2. Lighting and environment compositing\n3. Rendering optimizations for standard hardware\n\nHope this helps you on your CGI and animation journey!",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80",
    duration: "12:14",
    category: "Design",
    views: 485293,
    likes: 24810,
    dislikes: 112,
    createdAt: "2 days ago",
    creatorId: "c1",
    creatorName: "Mori Studio",
    creatorAvatar: "MS",
    creatorSubscribers: 128000,
    creatorVerified: true,
    tags: ["Blender", "CGI", "Design", "VFX", "Coding"],
  },
  {
    id: "v2",
    title: "Exploring Scenic Valleys: A Journey Through the Alps",
    description: "Unplug from the noise and embark on a relaxing virtual travel experience. Filmed entirely in native 4K, we wander through hidden valleys, serene lakes, and isolated mountain ranges.\n\nTake a moment to breathe, meditate, and enjoy the lush greens of the Swiss Alps.\n\n*Camera rig used: Custom 3-axis stabilizer + prime lenses.*",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
    duration: "09:56",
    category: "Travel",
    views: 1205128,
    likes: 84310,
    dislikes: 420,
    createdAt: "5 days ago",
    creatorId: "c2",
    creatorName: "Niko B",
    creatorAvatar: "NB",
    creatorSubscribers: 940000,
    creatorVerified: true,
    tags: ["Travel", "Swiss Alps", "Nature", "4K", "Relaxation"],
  },
  {
    id: "v3",
    title: "The Dreamer's Library: Surreal CGI Animation Breakdown",
    description: "Welcome back to the channel. Today we're analyzing the design principles behind 'Elephants Dream' - exploring the industrial fantasy sets, character animation keyframes, and the surreal physics models that defined early open-source filmmaking.\n\nMake sure to subscribe for weekly design and game engine deep dives!",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=800&q=80",
    duration: "10:53",
    category: "Design",
    views: 849000,
    likes: 42010,
    dislikes: 198,
    createdAt: "1 week ago",
    creatorId: "c3",
    creatorName: "Future Lab",
    creatorAvatar: "FL",
    creatorSubscribers: 250000,
    creatorVerified: false,
    tags: ["Animation", "3D Modeling", "Blender", "CGI"],
  },
  {
    id: "v4",
    title: "The Perfect Espresso shot: A Professional Barista's Secrets",
    description: "Ever wondered why your home-brewed espresso doesn't taste like the high-end boutique cafe down the street? In this video, I break down the absolute science of extraction temperature, grind consistency, and coffee bean degassing.\n\nGear used:\n- Custom dual-boiler espresso machine\n- Conical burr grinder\n\nLet me know your morning coffee setup in the comments below!",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1507133750040-4a8f57021571?auto=format&fit=crop&w=800&q=80",
    duration: "04:52",
    category: "Cooking",
    views: 201400,
    likes: 12900,
    dislikes: 85,
    createdAt: "1 day ago",
    creatorId: "c4",
    creatorName: "Tasting Notes",
    creatorAvatar: "TN",
    creatorSubscribers: 154000,
    creatorVerified: true,
    tags: ["Espresso", "Coffee", "Barista", "Cooking", "Morning Routine"],
  },
  {
    id: "v5",
    title: "Unlocking High-Speed Speedrun Secrets",
    description: "Today, we dive deep into the fascinating mechanics of physics engine exploits. How pixel-perfect wall clips and momentum conservation allow players to beat entire 30-hour platformer campaigns in under 12 minutes.\n\nSubscribe for more deep dives into retro game design and level exploits!",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&w=800&q=80",
    duration: "15:02",
    category: "Gaming",
    views: 613000,
    likes: 38200,
    dislikes: 210,
    createdAt: "3 days ago",
    creatorId: "c5",
    creatorName: "Pixel Perfect",
    creatorAvatar: "PP",
    creatorSubscribers: 420000,
    creatorVerified: true,
    tags: ["Gaming", "Speedrun", "Game Design", "Retro", "Exploits"],
  },
  {
    id: "v6",
    title: "Ambient Eurorack Modular Synth Session",
    description: "A simple, late-night generative ambient performance using a eurorack modular system. No preset loops or pre-recorded tracks; everything is modulated live via LFOs, multi-stage sequencers, and lush analog delays.\n\nPerfect background soundtrack for writing, designing, coding, or sleeping.",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=800&q=80",
    duration: "14:12",
    category: "Music",
    views: 96000,
    likes: 8100,
    dislikes: 22,
    createdAt: "6 days ago",
    creatorId: "c6",
    creatorName: "Rae Miles",
    creatorAvatar: "RM",
    creatorSubscribers: 50000,
    creatorVerified: false,
    tags: ["Modular Synth", "Ambient", "Eurorack", "Electronic Music", "Chill"],
  },
  {
    id: "v7",
    title: "Building a Geographically Distributed CDN From Scratch",
    description: "How does content get served to millions of users in under 10 milliseconds? In this system architecture breakdown, we program a multi-region caching layer, handle cache-busting protocols, and deploy DNS routing policies across 5 continents.\n\nGrab your favorite warm drink and let's get into the low-level systems engineering!",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80",
    duration: "18:30",
    category: "Technology",
    views: 320000,
    likes: 24500,
    dislikes: 104,
    createdAt: "4 days ago",
    creatorId: "c7",
    creatorName: "Lena Noor",
    creatorAvatar: "LN",
    creatorSubscribers: 88000,
    creatorVerified: false,
    tags: ["Coding", "System Architecture", "Network", "CDN", "Web Dev"],
  },
  {
    id: "v8",
    title: "The Psychology of Movie Soundtracks: How Sound Shapes Story",
    description: "Why does John Williams make us believe a shark is coming with just two notes? On today's podcast, we study the psychoacoustic effects of low-frequency oscillations, tension scales, and how modern cinema sound designers build dread or euphoria in seconds.",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    thumbnailUrl: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=800&q=80",
    duration: "11:24",
    category: "Podcasts",
    views: 172000,
    likes: 9320,
    dislikes: 45,
    createdAt: "1 week ago",
    creatorId: "c8",
    creatorName: "Field Notes",
    creatorAvatar: "FN",
    creatorSubscribers: 110000,
    creatorVerified: true,
    tags: ["Music", "Sound Design", "Cinema", "Podcast", "Acoustics"],
  },
];

const shorts = [
  {
    id: "s1",
    title: "Desk setup reset for a productive coding session ☕✨",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
    creatorName: "Mori Studio",
    creatorAvatar: "MS",
    likes: 45290,
    commentsCount: 382,
    shares: 1205,
    tags: ["workspace", "aesthetic", "coding"],
  },
  {
    id: "s2",
    title: "Unboxing the ultimate split keyboard ⌨️🤯",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    creatorName: "Future Lab",
    creatorAvatar: "FL",
    likes: 89100,
    commentsCount: 940,
    shares: 4892,
    tags: ["tech", "ergonomic", "keyboard"],
  },
  {
    id: "s3",
    title: "Late-night drive in Tokyo with synthwave loops 🌃🚙",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    creatorName: "Rae Miles",
    creatorAvatar: "RM",
    likes: 23102,
    commentsCount: 144,
    shares: 881,
    tags: ["tokyo", "synthwave", "chill"],
  },
  {
    id: "s4",
    title: "The fastest way to swap variables in Python without temp! 🐍🔥",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    creatorName: "Lena Noor",
    creatorAvatar: "LN",
    likes: 56193,
    commentsCount: 789,
    shares: 2309,
    tags: ["programming", "python", "hacks"],
  },
];

const comments: Record<string, any[]> = {
  v1: [
    {
      id: "comment1",
      videoId: "v1",
      userName: "Alex Rivers",
      userAvatar: "AR",
      text: "The lighting breakdown at 4:15 completely changed my perspective. Amazing stuff, Mori Studio!",
      createdAt: "1 day ago",
      likes: 342,
    },
    {
      id: "comment2",
      videoId: "v1",
      userName: "GamerPro99",
      userAvatar: "GP",
      text: "Is there any asset pack you would recommend for beginners attempting shader programming?",
      createdAt: "18 hours ago",
      likes: 12,
    },
  ],
  v2: [
    {
      id: "comment3",
      videoId: "v2",
      userName: "Sarah Jenkins",
      userAvatar: "SJ",
      text: "This felt like a warm hug. Added to my meditation playlist. Beautiful video quality!",
      createdAt: "4 days ago",
      likes: 821,
    },
  ],
  v3: [
    {
      id: "comment4",
      videoId: "v3",
      userName: "DesignDev",
      userAvatar: "DD",
      text: "Absolutely historic animation. Crazy to think how far open-source tech has advanced since Elephants Dream.",
      createdAt: "5 days ago",
      likes: 189,
    },
  ],
};

// --- API Routes ---

// Get all videos
app.get("/api/videos", (req, res) => {
  res.json(videos);
});

// Create new video
app.post("/api/videos", (req, res) => {
  const { title, description, videoUrl, thumbnailUrl, duration, category, tags, creatorName, creatorAvatar } = req.body;
  
  if (!title || !videoUrl) {
    return res.status(400).json({ error: "Title and Video URL are required." });
  }

  const newVideo = {
    id: `v_${Date.now()}`,
    title,
    description: description || "No description provided.",
    videoUrl,
    thumbnailUrl: thumbnailUrl || "https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=800&q=80",
    duration: duration || "02:30",
    category: category || "Other",
    views: 0,
    likes: 0,
    dislikes: 0,
    createdAt: "Just now",
    creatorId: "user_channel",
    creatorName: creatorName || "My Channel",
    creatorAvatar: creatorAvatar || "MC",
    creatorSubscribers: 0,
    creatorVerified: false,
    tags: tags || [],
  };

  videos.unshift(newVideo);
  comments[newVideo.id] = [];
  res.status(201).json(newVideo);
});

// Get all shorts
app.get("/api/shorts", (req, res) => {
  res.json(shorts);
});

// Get comments for a video
app.get("/api/videos/:id/comments", (req, res) => {
  const { id } = req.params;
  res.json(comments[id] || []);
});

// Post a comment to a video
app.post("/api/videos/:id/comments", (req, res) => {
  const { id } = req.params;
  const { userName, userAvatar, text } = req.body;

  if (!text) {
    return res.status(400).json({ error: "Comment text is required." });
  }

  const newComment = {
    id: `c_${Date.now()}`,
    videoId: id,
    userName: userName || "Anonymous Viewer",
    userAvatar: userAvatar || "AV",
    text,
    createdAt: "Just now",
    likes: 0,
  };

  if (!comments[id]) {
    comments[id] = [];
  }
  comments[id].unshift(newComment);
  res.status(201).json(newComment);
});

// AI Feature 1: Generate AI Title, Tags & Description using Gemini API (based on user's drafted title/file name)
app.post("/api/generate-metadata", async (req, res) => {
  try {
    const { titleInput, category } = req.body;
    if (!titleInput) {
      return res.status(400).json({ error: "Draft Title/Input is required." });
    }

    const prompt = `You are a viral YouTube channel strategist. Analyze the draft video concept/title: "${titleInput}" in the category "${category || "Technology"}". 
    Generate a high-converting, click-worthy YouTube Video Metadata package containing:
    1. A polished, engaging video title (aim for high click-through rate but no cheap clickbait).
    2. A structured, beautiful, informative markdown-style description including video chapters/highlights, social hooks, and a warm call-to-action.
    3. An array of 5-8 highly relevant, searchable tags.

    Respond STRICTLY with a valid JSON object matching this schema:
    {
      "title": "Polished, engaging video title",
      "description": "Structured markdown description with chapters, call-to-actions, and highlights",
      "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "A catchy, optimized YouTube-style video title." },
            description: { type: Type.STRING, description: "Detailed, well-formatted markdown video description." },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "5 to 8 SEO tags related to the content.",
            },
          },
          required: ["title", "description", "tags"],
        },
      },
    });

    const resultText = response.text;
    if (resultText) {
      const parsed = JSON.parse(resultText);
      return res.json(parsed);
    } else {
      throw new Error("Empty response from Gemini model.");
    }
  } catch (error: any) {
    console.error("Gemini Generate Metadata Error:", error);
    res.status(500).json({
      error: "Could not generate AI metadata",
      details: error.message || error,
    });
  }
});

// AI Feature 2: Simulate an AI Audience Comment (Reaction comment based on video context)
app.post("/api/videos/:id/ai-reply", async (req, res) => {
  try {
    const { id } = req.params;
    const video = videos.find((v) => v.id === id);
    if (!video) {
      return res.status(404).json({ error: "Video not found." });
    }

    const personas = [
      { name: "TechEnthusiast Max", avatar: "TM", style: "passionate tech-nerd, uses emojis, very excited about low-level specifics" },
      { name: "Cinematic Critic Elena", avatar: "CE", style: "constructive filmmaker critic, focuses on composition, camera styles, color grading" },
      { name: "Sarcastic Dev Kevin", avatar: "SK", style: "mildly sarcastic but friendly programmer, makes code jokes, asks about bugs" },
      { name: "Curious Student Lily", avatar: "CL", style: "polite enthusiast, asks a thoughtful question about how to reproduce this at home" },
    ];

    const randomPersona = personas[Math.floor(Math.random() * personas.length)];

    const prompt = `You are a real YouTube viewer named "${randomPersona.name}" writing a comment under this video:
    Video Title: "${video.title}"
    Video Description: "${video.description}"
    Video Creator: "${video.creatorName}"
    
    Write a natural-sounding, single-paragraph comment of 1 to 3 sentences in the style of a "${randomPersona.style}". Do not include any meta commentary, labels, or quotation marks. Keep it highly relevant to the specific subject described in the video title and description.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });

    const text = response.text?.trim() || "Wow, absolutely loved this content! Subscribing for more.";

    const aiComment = {
      id: `c_ai_${Date.now()}`,
      videoId: id,
      userName: `${randomPersona.name} [AI Audience]`,
      userAvatar: randomPersona.avatar,
      text,
      createdAt: "Just now",
      likes: Math.floor(Math.random() * 20),
      isAISimulatedReply: true,
    };

    if (!comments[id]) {
      comments[id] = [];
    }
    comments[id].unshift(aiComment);
    res.status(201).json(aiComment);
  } catch (error: any) {
    console.error("Gemini AI Reply Error:", error);
    res.status(500).json({ error: "Could not generate AI audience reply." });
  }
});

// AI Feature 3: Live chat message with the Creator persona of the video
app.post("/api/videos/:id/chat", async (req, res) => {
  try {
    const { id } = req.params;
    const { chatHistory, userMessage } = req.body; // chatHistory is array of { role: 'user' | 'model', text: string }
    
    const video = videos.find((v) => v.id === id);
    if (!video) {
      return res.status(404).json({ error: "Video not found." });
    }

    const systemInstruction = `You are "${video.creatorName}", the professional content creator who made the YouTube video titled "${video.title}".
    Video Description: "${video.description}"
    Creator Channel Bio: A premium hub focused on high-quality ${video.category} content, answering fan questions with clarity, excitement, and expert insight.
    
    The user is chatting with you in real-time under your video. Reply to the user's message as yourself, the creator. 
    Maintain your unique persona, refer back to the details of your video when relevant, and keep your answer friendly, concise (under 4 sentences), and engaging.
    Do not mention that you are an AI. You are strictly the content creator.`;

    // Format chat history for Gemini SDK
    const formattedContents = [];
    if (chatHistory && Array.isArray(chatHistory)) {
      for (const msg of chatHistory) {
        formattedContents.push({
          role: msg.role === "user" ? "user" : "model",
          parts: [{ text: msg.text }],
        });
      }
    }
    formattedContents.push({
      role: "user",
      parts: [{ text: userMessage }],
    });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
      },
    });

    const responseText = response.text || "Thanks for watching and commenting! I appreciate your support!";
    res.json({ text: responseText });
  } catch (error: any) {
    console.error("Gemini Creator Chat Error:", error);
    res.status(500).json({ error: "Could not communicate with the AI Creator." });
  }
});


async function startServer() {
  // Serve static built files or load Vite Dev Server
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(console.error);
