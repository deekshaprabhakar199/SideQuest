import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";
import confetti from "canvas-confetti";

async function readErrorMessage(res: Response, fallback: string): Promise<string> {
  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    const body = await res.json().catch(() => null);
    if (body && typeof body.message === "string") return body.message;
  } else {
    const text = await res.text().catch(() => "");
    if (text) return `${fallback} (non-JSON response)`;
  }
  return fallback;
}

export function useQuests() {
  return useQuery({
    queryKey: [api.quests.list.path],
    queryFn: async () => {
      const res = await fetch(api.quests.list.path, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch quests");
      return api.quests.list.responses[200].parse(await res.json());
    },
  });
}

export function useUserProgress() {
  return useQuery({
    queryKey: [api.user.progress.path],
    queryFn: async () => {
      const res = await fetch(api.user.progress.path, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch progress");
      return api.user.progress.responses[200].parse(await res.json());
    },
  });
}

export function useQuestHistory() {
  return useQuery({
    queryKey: [api.user.history.path],
    queryFn: async () => {
      const res = await fetch(api.user.history.path, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch history");
      return api.user.history.responses[200].parse(await res.json());
    },
  });
}

export function useUserInsights() {
  return useQuery({
    queryKey: [api.user.insights.path],
    queryFn: async () => {
      const res = await fetch(api.user.insights.path, { credentials: "include" });
      if (res.status === 401) return null;
      if (!res.ok) throw new Error("Failed to fetch insights");
      return api.user.insights.responses[200].parse(await res.json());
    },
  });
}

export function useCompleteQuest() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (questId: number) => {
      const url = buildUrl(api.quests.complete.path, { id: questId });
      const res = await fetch(url, {
        method: api.quests.complete.method,
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}), // Empty body as ID is in URL
      });

      if (!res.ok) {
        const errorBody = await res.json().catch(() => null);
        const errorMessage =
          (errorBody && typeof errorBody.message === "string" && errorBody.message) ||
          "Failed to complete quest";
        if (res.status === 401) throw new Error("Unauthorized");
        if (res.status === 409) throw new Error(errorMessage);
        throw new Error(errorMessage);
      }

      return api.quests.complete.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      // Invalidate queries to refresh UI
      queryClient.invalidateQueries({ queryKey: [api.quests.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.user.progress.path] });
      queryClient.invalidateQueries({ queryKey: [api.user.history.path] });
      queryClient.invalidateQueries({ queryKey: [api.user.insights.path] });

      // Visual feedback
      if (data.leveledUp) {
        confetti({
          particleCount: 150,
          spread: 80,
          origin: { y: 0.6 },
          colors: ['#FFD700', '#FFA500', '#FF4500'],
        });
        toast({
          title: "LEVEL UP! 🎉",
          description: `You reached Level ${data.progress.level}!`,
          className: "bg-secondary text-secondary-foreground border-none font-display",
        });
      } else {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.7 },
        });
        toast({
          title: "Quest Complete!",
          description: `+${data.xpGained} XP earned`,
          className: "bg-primary text-primary-foreground border-none font-display",
        });
      }
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useCreateCustomQuest() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (payload: { title: string; description?: string }) => {
      const res = await fetch(api.quests.createCustom.path, {
        method: api.quests.createCustom.method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errorBody = await res.json().catch(() => null);
        const message =
          (errorBody && typeof errorBody.message === "string" && errorBody.message) ||
          "Failed to create custom task";
        throw new Error(message);
      }
      return api.quests.createCustom.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.quests.list.path] });
      toast({
        title: "Custom task added",
        description: "Your daily custom task (10 XP) is ready.",
        className: "bg-primary text-primary-foreground border-none font-display",
      });
    },
    onError: (error) => {
      toast({
        title: "Could not add custom task",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}

export function useResetProgress() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.user.reset.path, {
        method: api.user.reset.method,
        credentials: "include",
      });
      if (!res.ok) {
        const message = await readErrorMessage(res, "Failed to reset progress");
        throw new Error(message);
      }
      const contentType = res.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        throw new Error("Reset endpoint returned non-JSON response. Please restart dev server.");
      }
      return api.user.reset.responses[200].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.user.progress.path] });
      queryClient.invalidateQueries({ queryKey: [api.user.history.path] });
      queryClient.invalidateQueries({ queryKey: [api.user.insights.path] });
      toast({
        title: "Fresh start ready",
        description: "Your level, XP, streak, and quest history were reset.",
        className: "bg-primary text-primary-foreground border-none font-display",
      });
    },
    onError: (error) => {
      toast({
        title: "Reset failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });
}
