import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup Auth First
  await setupAuth(app);
  registerAuthRoutes(app);

  // --- Quests ---
  app.get(api.quests.list.path, async (req, res) => {
    const quests = await storage.getQuests();
    res.json(quests);
  });

  app.post(api.quests.complete.path, isAuthenticated, async (req, res) => {
    try {
      const questId = parseInt(req.params.id);
      if (isNaN(questId)) return res.status(400).json({ message: "Invalid ID" });

      const userId = (req.user as any).claims.sub;
      const result = await storage.completeQuest(userId, questId);
      
      res.json(result);
    } catch (err) {
      if (err instanceof Error && err.message === "Quest not found") {
        return res.status(404).json({ message: "Quest not found" });
      }
      throw err;
    }
  });

  // --- User ---
  app.get(api.user.progress.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const progress = await storage.getUserProgress(userId);
    
    // Calculate next level XP (Current level * 100)
    // Level 1: 0-99. Next level at 100.
    // Level 2: 100-199. Next level at 200.
    const nextLevelXp = progress.level * 100;
    
    res.json({ ...progress, nextLevelXp });
  });

  app.get(api.user.history.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).claims.sub;
    const history = await storage.getUserHistory(userId);
    res.json(history);
  });

  // --- Seed Data ---
  seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existing = await storage.getQuests();
  if (existing.length === 0) {
    console.log("Seeding quests...");
    const quests = [
      { title: "Drink Water", description: "Hydrate!", xp: 5, category: "quick_win", icon: "GlassWater" },
      { title: "5 Min Walk", description: "Get moving.", xp: 10, category: "movement", icon: "Footprints" },
      { title: "Clean Desk", description: "Clear space, clear mind.", xp: 15, category: "productivity", icon: "Sparkles" },
      { title: "1 Work Task", description: "Focus block.", xp: 20, category: "productivity", icon: "Briefcase" },
      { title: "Stretch", description: "Reach for the sky!", xp: 10, category: "movement", icon: "Activity" },
      { title: "Read 1 Page", description: "Knowledge is power.", xp: 10, category: "mood", icon: "BookOpen" },
    ];
    
    for (const q of quests) {
      await storage.createQuest(q);
    }
    console.log("Seeding complete.");
  }
}
