import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { registerAudioRoutes } from "./replit_integrations/audio";
import { setupAuth } from "./auth"; // We will create this
import { openai } from "./replit_integrations/audio"; // Reuse openai client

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
        // Simple analysis via OpenAI
        const completion = await openai.chat.completions.create({
          model: "gpt-5.1",
          messages: [
            { role: "system", content: "You are an expert resume analyst. Analyze the following resume and return a JSON object with: summary (string), strengths (string array), weaknesses (string array), suggestions (string array)." },
            { role: "user", content: input.content }
          ],
          response_format: { type: "json_object" },
        });
        analysis = JSON.parse(completion.choices[0].message.content || "{}");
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
