import { storage } from "../server/storage";
import { chatStorage } from "../server/replit_integrations/chat/storage";
import { db } from "../server/db";
import { users, resumes, conversations, messages } from "@shared/schema";
import { scrypt, randomBytes } from "crypto";
import { promisify } from "util";

const scryptAsync = promisify(scrypt);

async function seed() {
  console.log("Seeding database...");

  // Check if users exist
  const existingUsers = await db.select().from(users).limit(1);
  if (existingUsers.length > 0) {
    console.log("Database already seeded.");
    return;
  }

  // Create Demo User
  const salt = randomBytes(16).toString("hex");
  const buf = (await scryptAsync("demo123", salt, 64)) as Buffer;
  const hashedPassword = `${salt}:${buf.toString("hex")}`;

  const user = await storage.createUser({
    username: "demo",
    password: hashedPassword,
  });
  console.log("Created user: demo / demo123");

  // Create Sample Resume
  await storage.createResume({
    userId: user.id,
    title: "Software Engineer Resume",
    content: "Experienced Software Engineer with 5 years of experience in React and Node.js. Skilled in TypeScript, PostgreSQL, and AWS.",
    analysis: {
      summary: "Strong technical background with focus on full-stack development.",
      strengths: ["React", "Node.js", "TypeScript"],
      weaknesses: ["Lack of leadership experience mentioned"],
      suggestions: ["Add metrics to achievements", "Include soft skills"]
    }
  });
  console.log("Created sample resume");

  // Create Sample Interview Conversation
  const conversation = await storage.createConversation("Practice Session: Intro", user.id);
  
  await chatStorage.createMessage(conversation.id, "assistant", "Hello! I'm your AI interviewer. Tell me about yourself.");
  await chatStorage.createMessage(conversation.id, "user", "Hi, I'm a software engineer passionate about building scalable applications.");
  
  console.log("Created sample interview");

  console.log("Seeding complete!");
}

seed().catch(console.error).finally(() => process.exit());
