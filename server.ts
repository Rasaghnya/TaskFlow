import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// API route for quote generation
app.get("/api/quote", async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return res.status(503).json({
      error: "Gemini API key is not configured. Please check Settings > Secrets.",
    });
  }

  try {
    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { "User-Agent": "aistudio-build" } },
    });

    const interaction = await ai.interactions.create({
      model: "gemini-helium",
      input:
        "Give me one short motivational quote for a task management app. Return JSON with 'quote' and 'author' string fields.",
      store: false,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            quote: { type: "string" },
            author: { type: "string" },
          },
          required: ["quote", "author"],
        },
      },
    });

    const text = interaction.output_text?.trim();
    if (!text) {
      return res.status(502).json({ error: "No quote returned from Gemini." });
    }

    const parsed = JSON.parse(text);
    if (typeof parsed.quote === "string" && typeof parsed.author === "string") {
      return res.json({ quote: parsed.quote, author: parsed.author });
    }
    return res.status(502).json({ error: "Invalid quote format returned from Gemini." });
  } catch (error) {
    const status =
      typeof (error as { status?: unknown })?.status === "number"
        ? (error as { status: number }).status
        : 500;
    const message = error instanceof Error ? error.message : String(error);
    console.error("Gemini Error:", message);

    if (status === 400 && message.includes("API_KEY_INVALID")) {
      return res.status(401).json({
        error: "API key not valid. Please check your Gemini API key in Settings > Secrets.",
      });
    }
    return res.status(status >= 400 && status < 600 ? status : 500).json({
      error: message,
    });
  }
});

async function startServer() {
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
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
