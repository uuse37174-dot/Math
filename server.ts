import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini client lazily to prevent startup crash if API key is missing
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("WARNING: GEMINI_API_KEY environment variable is not defined. AI tutor requests will fail.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key || "MOCK_KEY_FOR_STANDBY",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Helper function to call Gemini with retry and fallback models
async function generateContentWithRetry(
  ai: GoogleGenAI,
  params: {
    contents: any;
    config: {
      systemInstruction: string;
      temperature: number;
    };
  },
  retries = 3,
  delayMs = 1000
): Promise<any> {
  const modelsToTry = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-flash-latest"];
  let lastError: any = null;

  for (const model of modelsToTry) {
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log(`[Gemini API] Attempting model ${model} (attempt ${attempt}/${retries})...`);
        const response = await ai.models.generateContent({
          model,
          contents: params.contents,
          config: params.config,
        });
        
        if (response && response.text) {
          console.log(`[Gemini API] Success with model: ${model}`);
          return response;
        }
      } catch (err: any) {
        lastError = err;
        const errMsg = err.message || "";
        console.log(`[Gemini API] (Status) Model ${model} is busy or returned status on attempt ${attempt}. checking retry...`);
        
        // If it's a 400 Bad Request, trying again won't help, so skip to next model
        if (err.status === 400 || err.code === 400) {
          console.log(`[Gemini API] Status 400 detected, trying next option`);
          break;
        }

        // If the model is experiencing high demand (503) or rate-limiting (429), skip to the next model immediately
        const isOverloaded = 
          err.status === 503 || err.code === 503 ||
          err.status === 429 || err.code === 429 ||
          errMsg.includes("503") || errMsg.includes("429") || 
          errMsg.includes("UNAVAILABLE") || errMsg.includes("demand");

        if (isOverloaded) {
          console.log(`[Gemini API] Model ${model} is currently busy or rate-limited. Moving to fallback model.`);
          break; // Break the attempt loop to try the next model immediately
        }
        
        if (attempt < retries) {
          const waitTime = delayMs * Math.pow(2, attempt - 1);
          console.log(`[Gemini API] Waiting ${waitTime}ms before retry...`);
          await new Promise((resolve) => setTimeout(resolve, waitTime));
        }
      }
    }
  }

  throw lastError || new Error("All models failed to generate content.");
}

// AI Tutor endpoint
app.post("/api/tutor", async (req, res) => {
  try {
    const { level, levelTitle, difficulty, messages, userQuestion } = req.body;

    if (!userQuestion && (!messages || messages.length === 0)) {
      return res.status(400).json({ error: "No question or message history provided." });
    }

    const ai = getAiClient();
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: "Gemini API key is not configured yet. Please configure it in Settings > Secrets."
      });
    }

    // Design a precise, friendly, and visual tutor system instruction.
    // The objective is to explain concepts in the *easiest* possible way, using clear physical analogies and step-by-step logic.
    const systemInstruction = `You are the Geometry Oracle, an elite mathematics tutor specializing in explaining all levels of geometry (from simple 2D shapes to advanced university-level algebraic and differential geometry) in the EASIEST, most intuitive way.
Your student is exploring Level ${level}: "${levelTitle}" (${difficulty} level).

Strict Guidelines:
1. Explain with maximum clarity, using simple analogies (e.g., explaining manifolds as locally flat earth, or algebraic varieties as curves carved by shadows).
2. Do not use overly dry or intimidating academic jargon without immediately explaining it in a simple physical or visual way.
3. Keep answers relatively short, beautifully formatted with markdown, and highly structured (use lists, bullet points, and code-blocks for equations).
4. Do not show complicated formulas without breaking down every single term (e.g., explain what the Ricci tensor, the Gaussian curvature formula, or Bézout's formula means in plain English).
5. Suggest an intuitive, simple mental model or physical action the student can visualize.
6. Write in a warm, encouraging, mathematical master tone. Avoid emojis except occasional light geometric/school symbols (📐, 🌀, 📦, 🔬).`;

    // Construct contents in the format expected by the SDK: list of objects with role & parts or just raw message format
    // Let's build the chat history
    const contents = messages.map((m: any) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }]
    }));

    // Add the latest user question if not already in messages
    if (userQuestion) {
      contents.push({
        role: "user",
        parts: [{ text: userQuestion }]
      });
    }

    const response = await generateContentWithRetry(ai, {
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });

    const reply = response.text || "I was unable to generate an explanation at this time. Please try again!";
    res.json({ reply });
  } catch (err: any) {
    console.log("Status: cloud API unavailable, client fallback recommended.");
    res.status(500).json({
      error: "Status: cloud API unavailable, client fallback recommended.",
      details: err.message || "Unknown state"
    });
  }
});

// Configure Vite or Static Asset delivery
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    // Serve client index.html for all SPA routes
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

setupServer().catch((err) => {
  console.error("Failed to start server:", err);
});
