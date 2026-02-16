import { db } from "./db";
import {
  quests, userProgress, completedQuests,
  type Quest, type UserProgress, type CompletedQuest, type CreateQuestRequest,
  type CompletedQuestWithDetails
} from "@shared/schema";
import { eq, desc, and, sql } from "drizzle-orm";
import { authStorage, type IAuthStorage } from "./replit_integrations/auth/storage";

export interface IStorage extends IAuthStorage {
  // Quests
  getQuests(): Promise<Quest[]>;
  getQuest(id: number): Promise<Quest | undefined>;
  createQuest(quest: CreateQuestRequest): Promise<Quest>;

  // User Progress
  getUserProgress(userId: string): Promise<UserProgress>;
  updateUserProgress(userId: string, updates: Partial<UserProgress>): Promise<UserProgress>;

  // Completion
  completeQuest(userId: string, questId: number): Promise<{
    progress: UserProgress;
    xpGained: number;
    leveledUp: boolean;
  }>;
  getUserHistory(userId: string): Promise<CompletedQuestWithDetails[]>;
}

export class DatabaseStorage implements IStorage {
  // --- Auth Delegate ---
  getUser = authStorage.getUser.bind(authStorage);
  upsertUser = authStorage.upsertUser.bind(authStorage);

  // --- Quests ---
  async getQuests(): Promise<Quest[]> {
    return await db.select().from(quests).orderBy(quests.id);
  }

  async getQuest(id: number): Promise<Quest | undefined> {
    const [quest] = await db.select().from(quests).where(eq(quests.id, id));
    return quest;
  }

  async createQuest(quest: CreateQuestRequest): Promise<Quest> {
    const [newQuest] = await db.insert(quests).values(quest).returning();
    return newQuest;
  }

  // --- User Progress ---
  async getUserProgress(userId: string): Promise<UserProgress> {
    const [progress] = await db.select().from(userProgress).where(eq(userProgress.userId, userId));
    if (progress) return progress;

    // Initialize if not exists
    const [newProgress] = await db.insert(userProgress).values({ userId }).returning();
    return newProgress;
  }

  async updateUserProgress(userId: string, updates: Partial<UserProgress>): Promise<UserProgress> {
    const [updated] = await db
      .update(userProgress)
      .set(updates)
      .where(eq(userProgress.userId, userId))
      .returning();
    return updated;
  }

  // --- Completion Logic ---
  async completeQuest(userId: string, questId: number): Promise<{
    progress: UserProgress;
    xpGained: number;
    leveledUp: boolean;
  }> {
    return await db.transaction(async (tx) => {
      // 1. Get Quest XP
      const [quest] = await tx.select().from(quests).where(eq(quests.id, questId));
      if (!quest) throw new Error("Quest not found");

      // 2. Log completion
      await tx.insert(completedQuests).values({
        userId,
        questId,
      });

      // 3. Get current progress
      let [progress] = await tx.select().from(userProgress).where(eq(userProgress.userId, userId));
      if (!progress) {
        [progress] = await tx.insert(userProgress).values({ userId }).returning();
      }

      // 4. Calculate Streak
      const now = new Date();
      const lastActivity = progress.lastActivityDate ? new Date(progress.lastActivityDate) : null;
      let newStreak = progress.streak;

      if (lastActivity) {
        const isToday = now.toDateString() === lastActivity.toDateString();
        const isYesterday = new Date(now.getTime() - 86400000).toDateString() === lastActivity.toDateString();

        if (!isToday) {
          if (isYesterday) {
            newStreak += 1;
          } else {
            newStreak = 1; // Reset if missed a day
          }
        }
        // If isToday, streak stays same
      } else {
        newStreak = 1; // First ever activity
      }

      // 5. Calculate XP and Level
      const newXp = progress.currentXp + quest.xp;
      const oldLevel = progress.level;
      // Level up every 100 XP
      const newLevel = Math.floor(newXp / 100) + 1;
      const leveledUp = newLevel > oldLevel;

      // 6. Update Progress
      const [updatedProgress] = await tx
        .update(userProgress)
        .set({
          currentXp: newXp,
          level: newLevel,
          streak: newStreak,
          lastActivityDate: now,
        })
        .where(eq(userProgress.userId, userId))
        .returning();

      return {
        progress: updatedProgress,
        xpGained: quest.xp,
        leveledUp,
      };
    });
  }

  async getUserHistory(userId: string): Promise<CompletedQuestWithDetails[]> {
    const rows = await db
      .select({
        completed: completedQuests,
        quest: quests,
      })
      .from(completedQuests)
      .innerJoin(quests, eq(completedQuests.questId, quests.id))
      .where(eq(completedQuests.userId, userId))
      .orderBy(desc(completedQuests.completedAt))
      .limit(50);

    return rows.map((row) => ({
      ...row.completed,
      quest: row.quest,
    }));
  }
}

export const storage = new DatabaseStorage();
