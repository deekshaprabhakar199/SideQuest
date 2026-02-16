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
  app.get(api.quests.list.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).id;
    const quests = await storage.getQuests(userId);
    res.json(quests);
  });

  app.post(api.quests.createCustom.path, isAuthenticated, async (req, res) => {
    try {
      const parsed = api.quests.createCustom.body.parse(req.body);
      const userId = (req.user as any).id;
      const quest = await storage.createDailyCustomQuest(userId, parsed.title, parsed.description);
      return res.status(201).json(quest);
    } catch (err) {
      if (err instanceof Error && err.message === "Custom quest already created today") {
        return res.status(409).json({ message: "You can only create one custom task per day" });
      }
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid custom task input" });
      }
      throw err;
    }
  });

  app.post(api.quests.complete.path, isAuthenticated, async (req, res) => {
    try {
      const rawQuestId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const questId = parseInt(rawQuestId, 10);
      if (isNaN(questId)) return res.status(400).json({ message: "Invalid ID" });

      const userId = (req.user as any).id;
      const result = await storage.completeQuest(userId, questId);
      
      res.json(result);
    } catch (err) {
      if (err instanceof Error && err.message === "Quest not found") {
        return res.status(404).json({ message: "Quest not found" });
      }
      if (err instanceof Error && err.message === "Quest already completed today") {
        return res.status(409).json({ message: "This quest is already completed for today" });
      }
      throw err;
    }
  });

  // --- User ---
  app.get(api.user.progress.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).id;
    const progress = await storage.checkInUser(userId);
    const nextLevelXp = (progress.level + 1) * 100;
    
    res.json({ ...progress, nextLevelXp });
  });

  app.get(api.user.history.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).id;
    const history = await storage.getUserHistory(userId);
    res.json(history);
  });

  app.get(api.user.insights.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).id;
    const [topQuestsLast10Days, completedLast10Days] = await Promise.all([
      storage.getTopQuestsLastDays(userId, 10),
      storage.getCompletedCountLastDays(userId, 10),
    ]);
    res.json({ topQuestsLast10Days, completedLast10Days });
  });

  app.post(api.user.reset.path, isAuthenticated, async (req, res) => {
    const userId = (req.user as any).id;
    await storage.resetUserProgress(userId);
    res.json({ message: "Progress reset successfully" });
  });

  // --- Seed Data ---
  seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existing = await storage.getQuests("__seed__");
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
