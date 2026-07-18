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
    description: "In this comprehensive visual arts masterclass, we dive deep into advanced rendering pipelines, custom shader builds, and how we leveraged open-source assets from Blender Foundation to create cinematic-grade visuals.\n\n### What We Cover:\n00:00 Setting up the VFX pipeline\n03:15 Lighting and environment compositing\n07:45 Rendering optimizations for standard hardware\n11:00 Final synthesis showcase\n\nHope this helps you on your CGI and animation journey!",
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
    transcript: "[00:00] Hi everyone, welcome to Mori Studio. Today we are kicking off our Masterclass on advanced visual arts and shaders. Setting up a high-performance visual effects pipeline is the foundation of any cinematic. [02:15] Let's import the gorgeous open-source character models from Blender Foundation. Notice how we configure the sub-surface scattering on the skin. [04:30] Next up is custom shader builds. We'll craft a bespoke edge-emission fresnel node to give our kinetic energy fields that iconic neon plasma glow. [07:45] Let's address rendering optimization. To run these complex physical lighting loops on standard hardware, we must bake ambient occlusion maps and restrict dynamic ray depths. [11:00] Finally, we synthesize everything together in the Blender compositor, applying an anamorphic lens flare and film grain overlay. Look at those results! Perfect cinematic grade visuals ready for production."
  },
  {
    id: "v2",
    title: "Exploring Scenic Valleys: A Journey Through the Alps",
    description: "Unplug from the noise and embark on a relaxing virtual travel experience. Filmed entirely in native 4K, we wander through hidden valleys, serene lakes, and isolated mountain ranges.\n\n### Journey Chapters:\n00:00 Alpine lakes & virtual valley overview\n02:30 Scaling the peaks of Mt. Titlis\n05:15 Serene lavender fields of Geneva\n08:00 Sunset over isolated Swiss cottages\n\nTake a moment to breathe, meditate, and enjoy the lush greens of the Swiss Alps.\n\n*Camera rig used: Custom 3-axis stabilizer + prime lenses.*",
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
    transcript: "[00:00] Welcome back. Unplug from the digital chatter and let's explore the hidden valleys of the Swiss Alps in 4K. Today, we're taking things slow. Breathe in, and let the serenity wash over you. [02:30] We are now ascending Mt. Titlis. Look at the clouds rolling over the jagged glaciers below. The sheer scale makes you realize how beautiful and vast nature is. [05:15] Moving down into the tranquil valleys of Geneva, we wander through endless, purple lavender fields. The aroma is almost palpable through the screen. [08:00] Finally, the sun begins to set over isolated alpine cottages. The golden hour light casts long, peaceful shadows over the lush green grass. It is a moment of pure, undistracted meditation. Thank you for joining me on this quiet journey."
  },
  {
    id: "v3",
    title: "The Dreamer's Library: Surreal CGI Animation Breakdown",
    description: "Welcome back to the channel. Today we're analyzing the design principles behind 'Elephants Dream' - exploring the industrial fantasy sets, character animation keyframes, and the surreal physics models that defined early open-source filmmaking.\n\n### Chapters Breakdown:\n00:00 Industrial fantasy set breakdown\n03:00 Character animation keyframes analysis\n06:30 Complex modular physics modeling\n09:15 Open-source pipeline summary\n\nMake sure to subscribe for weekly design and game engine deep dives!",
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
    verified: false,
    tags: ["Animation", "3D Modeling", "Blender", "CGI"],
    transcript: "[00:00] Hello design dreamers! Let's analyze 'Elephants Dream'—the historic, surreal open-source film that changed the CGI landscape. We will start by examining the industrial fantasy set. Notice the heavy brass pipes, mechanical scales, and gears designed to represent a living, typing dream machine. [03:00] Moving to keyframe character animations, the expressive timings of the characters Proog and Emo were crafted with exaggerated weight to convey surreal tension. [06:30] What about the physics simulation? The cable wires, moving pistons, and pneumatic hatches rely on custom-coded modular physics scripts designed to simulate dream-logic mechanics. [09:15] To summarize, this project laid the pipeline standards for Blender's open movie projects, proving that global teams could build film-quality CGI assets using fully collaborative, free, open-source software."
  },
  {
    id: "v4",
    title: "The Perfect Espresso shot: A Professional Barista's Secrets",
    description: "Ever wondered why your home-brewed espresso doesn't taste like the high-end boutique cafe down the street? In this video, I break down the absolute science of extraction temperature, grind consistency, and coffee bean degassing.\n\n### Timestamps:\n00:00 Boutique cafe secrets & intro\n01:15 Grinding burrs and bean profiling\n02:45 Tamping force & flow pre-infusion\n04:00 Pouring the perfect double shot\n\nGear used:\n- Custom dual-boiler espresso machine\n- Conical burr grinder\n\nLet me know your morning coffee setup in the comments below!",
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
    transcript: "[00:00] Stop using default settings! Let's learn the real chemistry of a perfect, boutique-cafe grade espresso shot. It all begins with bean choice. Freshly roasted beans must degas for at least seven days, otherwise excess carbon dioxide creates sour, hyper-acidic notes. [01:15] Next is our grind. Use a flat-burr conical grinder. Standard grinders create uneven particle size distributions, leading to channeling. The grounds should feel like fine sand. [02:45] When tamping, apply 30 pounds of level pressure. Pre-infuse the coffee puck with 2 bars of water pressure for exactly 5 seconds to expand the grinds evenly. [04:00] Now, extract at 93 degrees Celsius. Watch that stream—it should look like warm, thick honey pouring smoothly. Pull exactly 36 grams of liquid espresso from an 18-gram coffee dose in 28 seconds. Look at that gorgeous, golden-brown tiger-striped crema. Absolute perfection."
  },
  {
    id: "v5",
    title: "Unlocking High-Speed Speedrun Secrets",
    description: "Today, we dive deep into the fascinating mechanics of physics engine exploits. How pixel-perfect wall clips and momentum conservation allow players to beat entire 30-hour platformer campaigns in under 12 minutes.\n\n### Video Chapters:\n00:00 Retro physics engine exploit overview\n04:15 Pixel-perfect wall clips demonstration\n08:30 Speedruns momentum vector loops\n12:45 World record live commentary analysis\n\nSubscribe for more deep dives into retro game design and level exploits!",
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
    transcript: "[00:00] What's up runners! Today we're analyzing the insane physics hacks that turn 30-hour retro campaigns into a 12-minute sprint. Let's break down the mathematical sub-systems of the game's movement code. [04:15] First, wall clips. By hitting a precise sub-pixel coordinate while crouching at a 45-degree angle, we trick the collision box into registering our player as already inside the wall, skipping entire level zones instantly. [08:30] Next, momentum vector loops. The game stores horizontal velocity as a float variable without an upper clamp. By initiating backwards slide jumps continuously, our momentum compounds exponentially. [12:45] Let's analyze the current world record live commentary. Watch the runner execute these frames flawlessly under pressure. That's how history is made."
  },
  {
    id: "v6",
    title: "Ambient Eurorack Modular Synth Session",
    description: "A simple, late-night generative ambient performance using a eurorack modular system. No preset loops or pre-recorded tracks; everything is modulated live via LFOs, multi-stage sequencers, and lush analog delays.\n\n### Patch Chapters:\n00:00 Late-night eurorack patch setup\n03:30 Reverb filter envelope sweep\n07:15 LFO low-pass modular synths loop\n11:45 Ambient rain drift fading out\n\nPerfect background soundtrack for writing, designing, coding, or sleeping.",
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
    transcript: "[00:00] [Subtle humming of a modular synthesizer warming up]. No samples, no pre-saved digital tracks. This is fully generative modular sound. We start by establishing a slow drone using three analog triangle-wave oscillators. [03:30] Now, we route the oscillators through a resonant low-pass filter, slowly sweeping the filter envelope using a random stepped voltage source to make the sound breathe. [07:15] Let's introduce the ambient lead sequence. The sequencer is set to a Pentatonic minor scale, triggered randomly to prevent repetitive loops. It feeds into a cascading stereo bucket-brigade analog delay. [11:45] We blend in a custom noise generator mimicking the organic white noise of soft rain falling on glass. The sound drifts, slowly fading away into silence. Close your eyes and let it flow."
  },
  {
    id: "v7",
    title: "Building a Geographically Distributed CDN From Scratch",
    description: "How does content get served to millions of users in under 10 milliseconds? In this system architecture breakdown, we program a multi-region caching layer, handle cache-busting protocols, and deploy DNS routing policies across 5 continents.\n\n### Course Outline:\n00:00 Multi-region caching & CDN intro\n04:30 Writing the cache-busting protocol\n09:15 DNS routing across 5 continents\n14:00 Load balancing live failover test\n\nGrab your favorite warm drink and let's get into the low-level systems engineering!",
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
    transcript: "[00:00] Welcome systems engineers! Today, we're building a highly distributed Content Delivery Network (CDN) from the ground up. The primary challenge is reducing latency. We'll deploy edge cache servers across key geographic regions. [04:30] Let's write the C cache validation script. We will implement Cache-Control headers, stale-while-revalidate mechanisms, and custom cryptographic hash-checking to handle instant cache-busting. [09:15] Next is DNS routing. We will write GeoDNS routing policies that resolve domain requests to the physically closest server IP address. [14:00] Finally, let's run a heavy stress-test. We will simulate a traffic spike of 500,000 requests per second. Watch as our load-balancer triggers immediate failover to the standby Frankfurt edge server within 8 milliseconds. Not a single packet lost!"
  },
  {
    id: "v8",
    title: "The Psychology of Movie Soundtracks: How Sound Shapes Story",
    description: "Why does John Williams make us believe a shark is coming with just two notes? On today's podcast, we study the psychoacoustic effects of low-frequency oscillations, tension scales, and how modern cinema sound designers build dread or euphoria in seconds.\n\n### Episode Highlights:\n00:00 Psychoacoustics of tension strings\n03:00 Low frequency oscillators in horror\n06:15 Cinematic mood sound design loops\n09:30 Summary of John Williams scores",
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
    transcript: "[00:00] Welcome back to Field Notes. Why does cinematic audio bypass our logical brain? Today, we explore psychoacoustics. When tension strings play semitones slowly getting faster, our brain registers immediate physical threat. [03:00] Let's analyze low-frequency oscillators. Deep, subsonic rumbles around 19 Hertz simulate the natural infrasound of earthquakes, causing immediate evolutionary panic and dread in horror movie goers. [06:15] In contrast, we use major-seventh synth swells to trigger a massive dopamine release, creating awe and euphoric cinematic wonder. [09:30] We conclude with a deep dive into John Williams' scores. By using simple, primal brass intervals, he crafts unforgettable, emotionally charged identities for iconic cinematic heroes. Sound isn't just an accessory—it's the narrator."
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
    transcript: "",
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

// AI Feature: Generate a bulleted summary of the video based on its transcript using Gemini API
app.post("/api/videos/:id/summarize", async (req, res) => {
  try {
    const { id } = req.params;
    const video = videos.find((v) => v.id === id);
    if (!video) {
      return res.status(404).json({ error: "Video not found." });
    }

    // Get the transcript, or synthesize one if it's a custom uploaded video
    let transcript = (video as any).transcript;
    if (!transcript) {
      // Use Gemini to synthesize a realistic transcript based on the video title, category, and description
      const transcriptPrompt = `You are an AI video captioning service. The user has uploaded a custom video:
      Title: "${video.title}"
      Category: "${video.category}"
      Description: "${video.description}"

      Generate a highly realistic spoken transcript of this video, complete with periodic bracketed timestamps (e.g., [00:00], [01:30], [03:00]).
      Keep the spoken content directly relevant to the video's description. The transcript should be 2-3 paragraphs long.
      Do not output any introductory or meta text, just output the raw transcribed speech text.`;

      const transResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: transcriptPrompt,
      });
      transcript = transResponse.text?.trim() || `[00:00] Presenting: ${video.title}. ${video.description}`;
      (video as any).transcript = transcript; // Cache it
    }

    const summaryPrompt = `You are an expert AI video analyst. Generate a highly structured, beautifully formatted markdown bulleted summary based on the following video transcript.

    Video Title: "${video.title}"
    Creator: "${video.creatorName}"

    Transcript:
    """
    ${transcript}
    """

    Respond with:
    1. A short, bold, professional one-sentence overview summarizing the core message.
    2. A structured set of 3 to 5 bullet points capturing the most valuable insights, technical specifics, or actionable lessons. Include emojis where appropriate.
    
    Make the response extremely polished, clear, and professional. Do not add any conversational intros/outros like "Here is the summary" or "Sure".`;

    const summaryResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: summaryPrompt,
    });

    const summary = summaryResponse.text?.trim() || "* No summary generated.";
    res.json({ summary });
  } catch (error: any) {
    console.error("Gemini Summarize Video Error:", error);
    res.status(500).json({
      error: "Could not generate AI video summary",
      details: error.message || error,
    });
  }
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

// --- AI STUDIO: Video Generation ---
app.post("/api/ai/generate-video", async (req, res) => {
  try {
    const { prompt, style, aspectRatio, duration } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required." });
    }

    const geminiPrompt = `You are an AI video synthesis director. A user wants to generate an AI video.
    Concept/Prompt: "${prompt}"
    Visual Style: "${style}"
    Aspect Ratio: "${aspectRatio}"
    Duration: "${duration} seconds"

    Generate a rich production package containing:
    1. A polished, click-worthy video title.
    2. An evocative, descriptive markdown story/description.
    3. An array of 5-8 descriptive tags (SEO).
    4. "script": Director's production notes detailing simulated focal lengths, camera lenses (e.g. 35mm, anamorphic flares), rendering passes, lighting setups, and visual compositions. Keep it technical and deeply cinematic!

    Respond STRICTLY with a valid JSON object matching this schema:
    {
      "title": "Title here",
      "description": "Evocative description here...",
      "tags": ["tag1", "tag2"],
      "script": "Director logs here..."
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: geminiPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            script: { type: Type.STRING }
          },
          required: ["title", "description", "tags", "script"]
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");

    // Map style presets to beautiful high-quality royalty-free video loops
    const styleVideoMap: Record<string, { videoUrl: string; thumbnailUrl: string }> = {
      cyberpunk: {
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4",
        thumbnailUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80"
      },
      cinematic: {
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/SubaruOutbackOnStreetAndDirt.mp4",
        thumbnailUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=800&q=80"
      },
      anime: {
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
        thumbnailUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=800&q=80"
      },
      retro: {
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
        thumbnailUrl: "https://images.unsplash.com/photo-1478737270239-2f02b77fc618?auto=format&fit=crop&w=800&q=80"
      },
      space: {
        videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoyrides.mp4",
        thumbnailUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=800&q=80"
      }
    };

    const asset = styleVideoMap[style] || styleVideoMap.cyberpunk;

    res.json({
      title: parsed.title || `${style.toUpperCase()} AI Synthesis`,
      description: parsed.description || "Synthesized using generative neural nodes.",
      tags: parsed.tags || [style, "ai-creator", "generative"],
      videoUrl: asset.videoUrl,
      thumbnailUrl: asset.thumbnailUrl,
      duration: `00:${duration.padStart(2, "0")}`,
      script: parsed.script || "Manual rendering overrides compiled successfully."
    });
  } catch (error: any) {
    console.error("AI Video Gen Error:", error);
    res.status(500).json({ error: "Failed to generate video loop." });
  }
});

// --- AI STUDIO: Video Editing ---
app.post("/api/ai/edit-video", async (req, res) => {
  try {
    const { videoId, editPrompt, presetStyle, includeCaptions } = req.body;
    if (!videoId) {
      return res.status(400).json({ error: "Video ID is required." });
    }

    const video = videos.find(v => v.id === videoId) || videos[0];

    const geminiPrompt = `You are a professional video editor and sound design assistant.
    The user wants to edit an existing video:
    Original Title: "${video.title}"
    Original Description: "${video.description}"
    Edit Request Instructions: "${editPrompt}"
    Style Preset: "${presetStyle}"

    Generate:
    1. A newly adjusted catchy title.
    2. A modified description showing the summary of AI edits made.
    3. An array of 4-6 updated SEO tags.
    4. A list of 4-5 scientific technical logs detailing visual adjustments (e.g., color channel shifts, contrast boosts, audio mixing).
    5. A list of 4-6 time-coded subtitle captions (starts from 0s up to 15s) relevant to the context of the edit instructions and video (e.g. [{"time": 0, "text": "ambient drone waves fade in"}, ...]).

    Respond STRICTLY with a valid JSON object matching this schema:
    {
      "title": "Adjusted Title",
      "description": "Refined description listing edits...",
      "tags": ["tag1", "tag2"],
      "logs": ["color space correction applied", "added high-frequency synth filter"],
      "captions": [{"time": 0, "text": "Intro hum"}, {"time": 3, "text": "Ambient synths swell"}]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: geminiPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            tags: { type: Type.ARRAY, items: { type: Type.STRING } },
            logs: { type: Type.ARRAY, items: { type: Type.STRING } },
            captions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  time: { type: Type.INTEGER },
                  text: { type: Type.STRING }
                },
                required: ["time", "text"]
              }
            }
          },
          required: ["title", "description", "tags", "logs", "captions"]
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");

    // Map style preset to visual CSS class filter representation
    const filterClassMap: Record<string, string> = {
      vintage: "sepia hue-rotate-[15deg] contrast-125 saturate-[0.85] brightness-95 filter drop-shadow-md",
      cyberpunk: "hue-rotate-[180deg] saturate-200 contrast-125 brightness-110",
      cinematic: "contrast-125 brightness-90 saturate-[1.10] filter grayscale-[0.05] contrast-[1.15]",
      lofi: "grayscale-[0.15] sepia-[0.20] saturate-[0.70] contrast-[1.05]"
    };

    const filterClass = filterClassMap[presetStyle] || "saturate-125";
    const soundTrackMap: Record<string, string> = {
      vintage: "1970s Vinyl Crackle & Brass",
      cyberpunk: "Retro Synthwave Pulsar Mix",
      cinematic: "Orchestral Resonance Drone",
      lofi: "Generative Chillhop Rain Loops"
    };

    res.json({
      title: parsed.title || `${video.title} (AI Remastered)`,
      description: parsed.description || "Redesigned with custom visual timelines and filters.",
      tags: parsed.tags || [...video.tags, "remastered"],
      filterClass: filterClass,
      captions: parsed.captions || [
        { time: 0, text: "AI Audio channel synchronized" },
        { time: 5, text: "Visual timeline processing complete" }
      ],
      logs: parsed.logs || ["Video stream color space converted", "Audio noise reduction active"],
      soundTrackName: soundTrackMap[presetStyle] || "Generative Ambience Node"
    });
  } catch (error: any) {
    console.error("AI Video Edit Error:", error);
    res.status(500).json({ error: "Failed to edit video loop." });
  }
});

// --- AI STUDIO: Thumbnail Image Generation ---
app.post("/api/ai/generate-image", async (req, res) => {
  try {
    const { prompt, style, aspectRatio, headline } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: "Prompt is required." });
    }

    let base64Image = null;
    let isFallback = true;

    // Try calling high-fidelity image generator if paid API key is available
    try {
      const imgRes = await ai.models.generateContent({
        model: "gemini-3.1-flash-lite-image",
        contents: prompt,
        config: {
          imageConfig: {
            aspectRatio: aspectRatio === "16:9" ? "16:9" : "1:1"
          }
        }
      });

      if (imgRes.candidates?.[0]?.content?.parts) {
        for (const part of imgRes.candidates[0].content.parts) {
          if (part.inlineData) {
            base64Image = `data:${part.inlineData.mimeType || "image/png"};base64,${part.inlineData.data}`;
            isFallback = false;
            break;
          }
        }
      }
    } catch (e) {
      console.log("No paid API key active or rate limited. Using Unsplash fallback pipeline...");
    }

    // Always fetch semantic keywords & theme details from Gemini to build a beautiful card overlay
    const geminiPrompt = `Analyze the thumbnail request:
    Subject: "${prompt}"
    Style Theme: "${style}"

    Generate:
    1. A list of 3 precise, single-word search tags/keywords for high-quality photography matching the subject (e.g. ["cyberpunk", "keyboard", "neon"]).
    2. A catchy, short title overlay of 1-3 words (e.g. "NEON DREAMS", "LOFI MIX").
    3. Design color scheme details:
       - "bgColor": A dark semi-transparent color for elegant bottom-gradient background (e.g. "rgba(8,8,12,0.95)").
       - "textColor": A bright high-contrast color for the headline text matching the vibe (e.g. "#ec4899" for pink neon, "#a78bfa" for violet, etc.).
       - "badgeColor": A branding tag color (e.g. "#6366f1").
       - "fontFamily": A beautiful monospace or system font matching the vibe (e.g. "monospace" or "sans-serif").

    Respond STRICTLY with a valid JSON object matching this schema:
    {
      "keywords": ["tag1", "tag2"],
      "headlineText": "Short text",
      "styleConfig": {
        "bgColor": "rgba(r,g,b,a)",
        "textColor": "#hex",
        "badgeColor": "#hex",
        "fontFamily": "font-sans"
      }
    }`;

    const keywordRes = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: geminiPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
            headlineText: { type: Type.STRING },
            styleConfig: {
              type: Type.OBJECT,
              properties: {
                bgColor: { type: Type.STRING },
                textColor: { type: Type.STRING },
                badgeColor: { type: Type.STRING },
                fontFamily: { type: Type.STRING }
              },
              required: ["bgColor", "textColor", "badgeColor", "fontFamily"]
            }
          },
          required: ["keywords", "headlineText", "styleConfig"]
        }
      }
    });

    const design = JSON.parse(keywordRes.text?.trim() || "{}");
    const keywords = design.keywords || [style, "concept"];
    
    // Unsplash featured random image query using exact high-resolution keywords!
    const fallbackUrl = `https://images.unsplash.com/featured/${aspectRatio === "16:9" ? "1200x675" : "800x800"}/?${encodeURIComponent(keywords.join(","))}`;

    res.json({
      url: base64Image || fallbackUrl,
      isFallback: isFallback,
      keywords: keywords,
      headlineText: headline || design.headlineText || "CONCEPT ART",
      styleConfig: design.styleConfig || {
        bgColor: "rgba(10,10,12,0.9)",
        textColor: "#a78bfa",
        badgeColor: "#6366f1",
        fontFamily: "sans-serif"
      }
    });
  } catch (error: any) {
    console.error("AI Image Gen Error:", error);
    res.status(500).json({ error: "Failed to compile image thumbnail." });
  }
});

// --- AI STUDIO: Auto-Curated Mood Playlists ---
app.post("/api/ai/curate-playlists", async (req, res) => {
  try {
    const { videos } = req.body;
    if (!videos || !Array.isArray(videos)) {
      return res.status(400).json({ error: "An array of videos is required." });
    }

    if (videos.length === 0) {
      return res.json({ playlists: [] });
    }

    const geminiPrompt = `You are an expert AI music & video lounge curator. Analyze the following titles and details of user-selected videos:
    ${JSON.stringify(videos.map(v => ({ id: v.id, title: v.title })), null, 2)}

    Categorize and group them into 3 distinct Mood Playlists: "Focus", "Workout", and "Chill".
    
    Assign each video to the most appropriate mood playlist. Be inclusive:
    - Coding, modular synth, technical architecture, and system design fit best under "Focus".
    - Travel, mountains, valleys, cafe, and coffee fit best under "Chill".
    - Speedruns, gaming exploits, and fast action fit best under "Workout".
    If a video doesn't match perfectly, use your best judgment to place it in one of these three playlists. Do not leave any video uncategorized if possible.

    For each of the 3 playlists ("Focus", "Workout", "Chill"), provide:
    1. "id": the lowercase mood name (e.g. "focus", "workout", "chill").
    2. "name": A creative, high-fidelity name for the mood group (e.g. "Focus Deep Coding Flow", "Adrenaline Speedruns", "Ambient Scenic Chillout").
    3. "description": A short, stylized one-sentence description explaining the theme of this curated group.
    4. "videoIds": The array of video IDs belonging to this mood. Only include a playlist if it has at least one video.

    Respond STRICTLY with a valid JSON object matching this schema:
    {
      "playlists": [
        {
          "id": "focus",
          "name": "Focus Deep Coding Flow",
          "description": "Lofi synthesizers and systems engineering sessions to lock in your focus.",
          "videoIds": ["v1", "v7"]
        }
      ]
    }`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: geminiPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            playlists: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  description: { type: Type.STRING },
                  videoIds: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["id", "name", "description", "videoIds"]
              }
            }
          },
          required: ["playlists"]
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    res.json(parsed);
  } catch (error: any) {
    console.error("AI Playlist Curation Error:", error);
    res.status(500).json({ error: "Failed to curate mood playlists." });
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
