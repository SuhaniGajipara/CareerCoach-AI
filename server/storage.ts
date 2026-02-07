import { users, resumes, conversations, messages, type User, type InsertUser, type Resume, type InsertResume, type Conversation, type Message } from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Users
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Resumes
  getResumes(userId: number): Promise<Resume[]>;
  getResume(id: number): Promise<Resume | undefined>;
  createResume(resume: InsertResume): Promise<Resume>;
  updateResumeAnalysis(id: number, analysis: any): Promise<Resume>;

  // Conversations (Interviews)
  getUserConversations(userId: number): Promise<Conversation[]>;
  createConversation(title: string, userId: number): Promise<Conversation>;
}

export class DatabaseStorage implements IStorage {
  // === Users ===
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  // === Resumes ===
  async getResumes(userId: number): Promise<Resume[]> {
    return db.select().from(resumes).where(eq(resumes.userId, userId)).orderBy(desc(resumes.createdAt));
  }

  async getResume(id: number): Promise<Resume | undefined> {
    const [resume] = await db.select().from(resumes).where(eq(resumes.id, id));
    return resume;
  }

  async createResume(insertResume: InsertResume): Promise<Resume> {
    const [resume] = await db.insert(resumes).values(insertResume).returning();
    return resume;
  }

  async updateResumeAnalysis(id: number, analysis: any): Promise<Resume> {
    const [resume] = await db.update(resumes)
      .set({ analysis })
      .where(eq(resumes.id, id))
      .returning();
    return resume;
  }

  // === Conversations ===
  async getUserConversations(userId: number): Promise<Conversation[]> {
    return db.select().from(conversations)
      .where(eq(conversations.userId, userId))
      .orderBy(desc(conversations.createdAt));
  }

  async createConversation(title: string, userId: number): Promise<Conversation> {
    const [conversation] = await db.insert(conversations).values({ title, userId }).returning();
    return conversation;
  }
}

export const storage = new DatabaseStorage();
