import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialized Gemini Client
let aiClient: GoogleGenAI | null = null;
function getAI(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required but missing. Please check your AI Studio secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API: Analyze User Natural Language Input
app.post("/api/ai/analyze", async (req, res) => {
  try {
    const { prompt, today } = req.body;

    if (!prompt || typeof prompt !== "string") {
      res.status(400).json({ error: "prompt is required and must be a string." });
      return;
    }

    const todayDateStr = today || new Date().toISOString().split("T")[0];
    const ai = getAI();

    const systemInstruction = `
You are an expert Project Manager. Your task is to analyze natural language prompts and extract a highly structured, professional task checklist.

Today's Date: ${todayDateStr}

Rules for extraction:
1. Extract a clear, concise project title.
2. Calculate the deadline carefully based on relative terms like "내일" (tomorrow), "다음주 금요일" (next Friday), "이틀 뒤" (in two days) relative to Today's Date. Translate them precisely to 'YYYY-MM-DD'. If no year is specified, use the current year or next year depending on which represents the closest future date. If absolutely no deadline can be inferred, default to Today's Date + 7 days.
3. Extract explicit tasks from the user's text. Assign a priority of 'High', 'Medium', or 'Low' based on user emphasis or urgency.
4. Suggest 3 to 5 highly relevant additional tasks ("suggestions") that the user likely missed, tailored to the project context, along with a short explanation in Korean.
5. All output strings (project title, tasks, reasons) should be in Korean (or the same language as the user's input, with a strong preference for natural Korean since the user is prompting in Korean).
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            projectTitle: {
              type: Type.STRING,
              description: "A concise and clear title for the project.",
            },
            deadline: {
              type: Type.STRING,
              description: "The calculated deadline of the project based on the prompt in YYYY-MM-DD format.",
            },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: {
                    type: Type.STRING,
                    description: "The name/title of the specific task.",
                  },
                  priority: {
                    type: Type.STRING,
                    description: "Priority of the task: High, Medium, or Low.",
                  },
                },
                required: ["title", "priority"],
              },
              description: "Explicit list of tasks extracted from the user's text.",
            },
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: {
                    type: Type.STRING,
                    description: "An additional recommended task the user might have missed.",
                  },
                  reason: {
                    type: Type.STRING,
                    description: "A short explanation of why this task is recommended.",
                  },
                },
                required: ["title", "reason"],
              },
              description: "3 to 5 additional professional task recommendations.",
            },
          },
          required: ["projectTitle", "deadline", "tasks", "suggestions"],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error("No response generated from Gemini API.");
    }

    const parsedResult = JSON.parse(resultText);
    res.json(parsedResult);
  } catch (error: any) {
    console.error("Gemini analysis error:", error);
    res.status(500).json({ error: error.message || "Internal server error" });
  }
});

// Configure Vite or Static File Serving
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
    // Serve index.html for SPA fallback
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
