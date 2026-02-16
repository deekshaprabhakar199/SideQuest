import { db } from "./db";
import {
  quests, userProgress, completedQuests, dailyCustomQuests,
  type Quest, type UserProgress, type CompletedQuest, type CreateQuestRequest,
  type CompletedQuestWithDetails
} from "@shared/schema";
import { eq, desc, and, gte, lt, sql } from "drizzle-orm";
import { authStorage, type IAuthStorage } from "./replit_integrations/auth/storage";

export type QuestCompletionInsight = {
  questId: number;
  title: string;
  count: number;
};

export interface IStorage extends IAuthStorage {
  // Quests
  getQuests(userId: string): Promise<Quest[]>;
  getQuest(id: number): Promise<Quest | undefined>;
  createQuest(quest: CreateQuestRequest): Promise<Quest>;
  createDailyCustomQuest(userId: string, title: string, description?: string): Promise<Quest>;

  // User Progress
  getUserProgress(userId: string): Promise<UserProgress>;
  checkInUser(userId: string): Promise<UserProgress>;
  updateUserProgress(userId: string, updates: Partial<UserProgress>): Promise<UserProgress>;
  resetUserProgress(userId: string): Promise<void>;

  // Completion
  completeQuest(userId: string, questId: number): Promise<{
    progress: UserProgress;
    xpGained: number;
    leveledUp: boolean;
  }>;
  getUserHistory(userId: string): Promise<CompletedQuestWithDetails[]>;
  getTopQuestsLastDays(userId: string, days: number): Promise<QuestCompletionInsight[]>;
  getCompletedCountLastDays(userId: string, days: number): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  // --- Auth Delegate ---
  getUser = authStorage.getUser.bind(authStorage);
  getUserByEmail = authStorage.getUserByEmail.bind(authStorage);
  createUser = authStorage.createUser.bind(authStorage);
  upsertUser = authStorage.upsertUser.bind(authStorage);

  // --- Quests ---
  async getQuests(userId: string): Promise<Quest[]> {
    const baseQuests = await db
      .select()
      .from(quests)
      .where(sql`${quests.category} <> 'custom'`)
      .orderBy(quests.id);

    const today = new Date();
    const dateKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(
      today.getDate(),
    ).padStart(2, "0")}`;

    const [dailyCustom] = await db
      .select({ quest: quests })
      .from(dailyCustomQuests)
      .innerJoin(quests, eq(dailyCustomQuests.questId, quests.id))
      .where(and(eq(dailyCustomQuests.userId, userId), eq(dailyCustomQuests.dateKey, dateKey)))
      .limit(1);

    if (!dailyCustom) return baseQuests;
    return [...baseQuests, dailyCustom.quest];
  }

  async getQuest(id: number): Promise<Quest | undefined> {
    const [quest] = await db.select().from(quests).where(eq(quests.id, id));
    return quest;
  }

  async createQuest(quest: CreateQuestRequest): Promise<Quest> {
    const [newQuest] = await db.insert(quests).values(quest).returning();
    return newQuest;
  }

  async createDailyCustomQuest(userId: string, title: string, description?: string): Promise<Quest> {
    const today = new Date();
    const dateKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(
      today.getDate(),
    ).padStart(2, "0")}`;

    const [existing] = await db
      .select()
      .from(dailyCustomQuests)
      .where(and(eq(dailyCustomQuests.userId, userId), eq(dailyCustomQuests.dateKey, dateKey)))
      .limit(1);

    if (existing) {
      throw new Error("Custom quest already created today");
    }

    return db.transaction(async (tx) => {
      const [quest] = await tx
        .insert(quests)
        .values({
          title: title.trim(),
          description: description?.trim() || "Your custom quest for today",
          xp: 10,
          category: "custom",
          icon: "Sparkles",
        })
        .returning();

      await tx.insert(dailyCustomQuests).values({
        userId,
        dateKey,
        questId: quest.id,
      });

      return quest;
    });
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

  async checkInUser(userId: string): Promise<UserProgress> {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    let [progress] = await db.select().from(userProgress).where(eq(userProgress.userId, userId));
    if (!progress) {
      [progress] = await db
        .insert(userProgress)
        .values({
          userId,
          streak: 1,
          lastCheckInDate: now,
          checkInDays: 1,
        })
        .returning();
      return progress;
    }

    const lastCheckIn = progress.lastCheckInDate ? new Date(progress.lastCheckInDate) : null;
    const alreadyCheckedInToday =
      lastCheckIn !== null && lastCheckIn.toDateString() === startOfToday.toDateString();
    if (alreadyCheckedInToday) {
      return progress;
    }

    const yesterday = new Date(startOfToday);
    yesterday.setDate(yesterday.getDate() - 1);
    const checkedInYesterday =
      lastCheckIn !== null && lastCheckIn.toDateString() === yesterday.toDateString();

    const newStreak = checkedInYesterday ? progress.streak + 1 : 1;
    const [updated] = await db
      .update(userProgress)
      .set({
        streak: newStreak,
        lastCheckInDate: now,
        checkInDays: progress.checkInDays + 1,
      })
      .where(eq(userProgress.userId, userId))
      .returning();

    return updated;
  }

  async resetUserProgress(userId: string): Promise<void> {
    const now = new Date();
    const customQuestRows = await db
      .select({ questId: dailyCustomQuests.questId })
      .from(dailyCustomQuests)
      .where(eq(dailyCustomQuests.userId, userId));

    await db.delete(completedQuests).where(eq(completedQuests.userId, userId));
    await db.delete(dailyCustomQuests).where(eq(dailyCustomQuests.userId, userId));
    for (const row of customQuestRows) {
      await db.delete(quests).where(and(eq(quests.id, row.questId), eq(quests.category, "custom")));
    }
    await db
      .update(userProgress)
      .set({
        level: 0,
        currentXp: 0,
        streak: 0,
        lastActivityDate: null,
        // Set to "today" so immediate refetch does not auto-check-in back to 1.
        lastCheckInDate: now,
        checkInDays: 0,
      })
      .where(eq(userProgress.userId, userId));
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

      const now = new Date();
      const startOfToday = new Date(now);
      startOfToday.setHours(0, 0, 0, 0);
      const startOfTomorrow = new Date(startOfToday);
      startOfTomorrow.setDate(startOfTomorrow.getDate() + 1);

      // Only one completion per quest per day for each user.
      const [alreadyCompletedToday] = await tx
        .select({ id: completedQuests.id })
        .from(completedQuests)
        .where(
          and(
            eq(completedQuests.userId, userId),
            eq(completedQuests.questId, questId),
            gte(completedQuests.completedAt, startOfToday),
            lt(completedQuests.completedAt, startOfTomorrow),
          ),
        )
        .limit(1);

      if (alreadyCompletedToday) {
        throw new Error("Quest already completed today");
      }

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

      // 4. Calculate XP and Level
      const newXp = progress.currentXp + quest.xp;
      const oldLevel = progress.level;
      // Level up every 100 XP
      const newLevel = Math.floor(newXp / 100);
      const leveledUp = newLevel > oldLevel;

      // 5. Update Progress
      const [updatedProgress] = await tx
        .update(userProgress)
        .set({
          currentXp: newXp,
          level: newLevel,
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

  async getTopQuestsLastDays(userId: string, days: number): Promise<QuestCompletionInsight[]> {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const rows = await db
      .select({
        questId: quests.id,
        title: quests.title,
        count: sql<number>`count(${completedQuests.id})::int`,
      })
      .from(completedQuests)
      .innerJoin(quests, eq(completedQuests.questId, quests.id))
      .where(and(eq(completedQuests.userId, userId), gte(completedQuests.completedAt, since)))
      .groupBy(quests.id, quests.title)
      .orderBy(desc(sql<number>`count(${completedQuests.id})::int`))
      .limit(5);

    return rows;
  }

  async getCompletedCountLastDays(userId: string, days: number): Promise<number> {
    const since = new Date();
    since.setDate(since.getDate() - days);

    const [row] = await db
      .select({
        count: sql<number>`count(${completedQuests.id})::int`,
      })
      .from(completedQuests)
      .where(and(eq(completedQuests.userId, userId), gte(completedQuests.completedAt, since)));

    return row?.count ?? 0;
  }
}

export const storage = new DatabaseStorage();
