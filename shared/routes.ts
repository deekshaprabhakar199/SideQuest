import { z } from 'zod';
import { quests, userProgress, completedQuests } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
};

export const api = {
  quests: {
    list: {
      method: 'GET' as const,
      path: '/api/quests' as const,
      responses: {
        200: z.array(z.custom<typeof quests.$inferSelect>()),
      },
    },
    complete: {
      method: 'POST' as const,
      path: '/api/quests/:id/complete' as const,
      responses: {
        200: z.object({
          progress: z.custom<typeof userProgress.$inferSelect>(),
          xpGained: z.number(),
          leveledUp: z.boolean(),
        }), // Returns updated progress and effects
        404: errorSchemas.notFound,
        401: errorSchemas.unauthorized,
        409: errorSchemas.validation,
      },
    },
    createCustom: {
      method: 'POST' as const,
      path: '/api/quests/custom' as const,
      body: z.object({
        title: z.string().min(1).max(80),
        description: z.string().max(160).optional(),
      }),
      responses: {
        201: z.custom<typeof quests.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        409: errorSchemas.validation,
      },
    },
  },
  user: {
    progress: {
      method: 'GET' as const,
      path: '/api/user/progress' as const,
      responses: {
        200: z.custom<typeof userProgress.$inferSelect & { nextLevelXp: number }>(),
        401: errorSchemas.unauthorized,
      },
    },
    history: {
      method: 'GET' as const,
      path: '/api/user/history' as const,
      responses: {
        200: z.array(z.custom<typeof completedQuests.$inferSelect & { quest: typeof quests.$inferSelect }>()),
        401: errorSchemas.unauthorized,
      },
    },
    insights: {
      method: 'GET' as const,
      path: '/api/user/insights' as const,
      responses: {
        200: z.object({
          topQuestsLast10Days: z.array(
            z.object({
              questId: z.number(),
              title: z.string(),
              count: z.number(),
            }),
          ),
          completedLast10Days: z.number(),
        }),
        401: errorSchemas.unauthorized,
      },
    },
    reset: {
      method: 'POST' as const,
      path: '/api/user/reset' as const,
      responses: {
        200: z.object({
          message: z.string(),
        }),
        401: errorSchemas.unauthorized,
      },
    },
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
