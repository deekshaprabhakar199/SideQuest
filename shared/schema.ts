import { pgTable, text, serial, integer, timestamp, boolean, uniqueIndex } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

export * from "./models/auth";

// === TABLE DEFINITIONS ===

// Predefined quests
export const quests = pgTable("quests", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  xp: integer("xp").notNull(),
  category: text("category").notNull(), // 'quick_win', 'movement', 'productivity', 'mood'
  icon: text("icon").notNull(), // lucide icon name
});

// User progress tracking (Level, XP, Streak)
export const userProgress = pgTable("user_progress", {
  userId: text("user_id").primaryKey().references(() => users.id), // One-to-one with users
  level: integer("level").default(0).notNull(),
  currentXp: integer("current_xp").default(0).notNull(),
  streak: integer("streak").default(0).notNull(),
  lastActivityDate: timestamp("last_activity_date"), // For streak calculation
  lastCheckInDate: timestamp("last_check_in_date"),
  checkInDays: integer("check_in_days").default(0).notNull(),
});

// Log of completed quests
export const completedQuests = pgTable("completed_quests", {
  id: serial("id").primaryKey(),
  userId: text("user_id").notNull().references(() => users.id),
  questId: integer("quest_id").notNull().references(() => quests.id),
  completedAt: timestamp("completed_at").defaultNow().notNull(),
});

// One user-created custom quest per day (maps to a quest row in `quests`)
export const dailyCustomQuests = pgTable(
  "daily_custom_quests",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull().references(() => users.id),
    dateKey: text("date_key").notNull(), // YYYY-MM-DD (local day)
    questId: integer("quest_id").notNull().references(() => quests.id),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("daily_custom_user_date_unique").on(table.userId, table.dateKey),
    uniqueIndex("daily_custom_quest_unique").on(table.questId),
  ],
);

// === RELATIONS ===
export const userProgressRelations = relations(userProgress, ({ one }) => ({
  user: one(users, {
    fields: [userProgress.userId],
    references: [users.id],
  }),
}));

export const completedQuestsRelations = relations(completedQuests, ({ one }) => ({
  user: one(users, {
    fields: [completedQuests.userId],
    references: [users.id],
  }),
  quest: one(quests, {
    fields: [completedQuests.questId],
    references: [quests.id],
  }),
}));

// === BASE SCHEMAS ===
export const insertQuestSchema = createInsertSchema(quests).omit({ id: true });
export const insertUserProgressSchema = createInsertSchema(userProgress);
export const insertCompletedQuestSchema = createInsertSchema(completedQuests).omit({ id: true, completedAt: true });

// === EXPLICIT API TYPES ===
export type Quest = typeof quests.$inferSelect;
export type UserProgress = typeof userProgress.$inferSelect;
export type CompletedQuest = typeof completedQuests.$inferSelect;
export type DailyCustomQuest = typeof dailyCustomQuests.$inferSelect;

export type CreateQuestRequest = z.infer<typeof insertQuestSchema>;
export type CompleteQuestRequest = { questId: number }; // Simple request body

// Response including quest details
export type CompletedQuestWithDetails = CompletedQuest & {
  quest: Quest;
};

export type FullUserProgress = UserProgress & {
  nextLevelXp: number; // Calculated field
};
