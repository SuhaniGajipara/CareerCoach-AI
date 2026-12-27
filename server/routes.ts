import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { registerAudioRoutes } from "./replit_integrations/audio";
import { setupAuth } from "./auth"; // We will create this
import Groq from "groq-sdk";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY!,
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Set up Authentication
  setupAuth(app);

  // Register Integration Routes (Audio/Voice)
  registerAudioRoutes(app);

  // === Resumes ===
  app.get(api.resumes.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const resumes = await storage.getResumes(req.user.id);
    res.json(resumes);
  });

  app.post(api.resumes.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    try {
      const input = api.resumes.create.input.parse(req.body);
      
      let analysis = null;
      if (input.analyze) {
  const prompt = `
You are an expert resume analyst.

Analyze the resume below and respond ONLY in valid JSON with this structure:
{
  "summary": string,
  "strengths": string[],
  "weaknesses": string[],
  "suggestions": string[]
}

Resume:
${input.content}
`;

const response = await groq.chat.completions.create({
  model: "llama-3.1-8b-instant", // fast + free
  messages: [
    {
      role: "system",
      content: "You are an expert resume analyst. Always respond only in valid JSON."
    },
    {
      role: "user",
      content: prompt
    }
  ],
  temperature: 0.7,
});
  const text = response.choices[0]?.message?.content || "";

  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    analysis = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
  } catch {
    analysis = {
      summary: "Could not parse AI response.",
      strengths: [],
      weaknesses: [],
      suggestions: []
    };
  }
}

      const resume = await storage.createResume({
        title: input.title,
        content: input.content,
        userId: req.user.id,
        analysis
      });
      res.status(201).json(resume);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error("Resume creation error:", err);
      res.status(500).json({ message: "Failed to create resume" });
    }
  });

  app.get(api.resumes.get.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const resume = await storage.getResume(Number(req.params.id));
    if (!resume || resume.userId !== req.user.id) return res.sendStatus(404);
    res.json(resume);
  });

  // === Interviews (Conversations) ===
  app.get(api.interviews.list.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const conversations = await storage.getUserConversations(req.user.id);
    res.json(conversations);
  });

  app.post(api.interviews.create.path, async (req, res) => {
    if (!req.isAuthenticated()) return res.sendStatus(401);
    const { title } = req.body;
    const conversation = await storage.createConversation(title, req.user.id);
    res.status(201).json(conversation);
  });

  return httpServer;
}