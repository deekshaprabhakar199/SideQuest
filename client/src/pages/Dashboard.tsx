import { useMemo, useState } from "react";
import {
  useQuests,
  useUserProgress,
  useCompleteQuest,
  useQuestHistory,
  useUserInsights,
  useResetProgress,
  useCreateCustomQuest,
} from "@/hooks/use-quests";
import { useAuth } from "@/hooks/use-auth";
import { QuestCard } from "@/components/QuestCard";
import { XPBar } from "@/components/XPBar";
import { AnimatePresence } from "framer-motion";
import { Loader2, LogOut, LayoutDashboard, BarChart3, RotateCcw, Quote, Activity, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDailyQuote } from "@/lib/daily-quote";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { data: quests, isLoading: loadingQuests } = useQuests();
  const { data: progress, isLoading: loadingProgress } = useUserProgress();
  const { data: history, isLoading: loadingHistory } = useQuestHistory();
  const { data: insights, isLoading: loadingInsights } = useUserInsights();
  const { mutate: completeQuest, isPending: isCompleting } = useCompleteQuest();
  const { mutate: resetProgress, isPending: isResetting } = useResetProgress();
  const { mutate: createCustomQuest, isPending: isCreatingCustom } = useCreateCustomQuest();
  const [customTitle, setCustomTitle] = useState("");
  const [customDescription, setCustomDescription] = useState("");
  const [showCustomTaskForm, setShowCustomTaskForm] = useState(false);
  const dailyQuote = useDailyQuote();

  const completedTodayQuestIds = useMemo(() => {
    const today = new Date().toDateString();
    return new Set(
      (history ?? [])
        .filter((entry) => new Date(entry.completedAt).toDateString() === today)
        .map((entry) => entry.questId),
    );
  }, [history]);

  const dailyActivity = useMemo(() => {
    const counts = new Map<string, number>();
    (history ?? []).forEach((entry) => {
      const day = new Date(entry.completedAt);
      const key = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });

    const result: Array<{ label: string; count: number }> = [];
    for (let i = 9; i >= 0; i -= 1) {
      const day = new Date();
      day.setDate(day.getDate() - i);
      const key = `${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`;
      result.push({
        label: day.toLocaleDateString(undefined, { weekday: "short" }),
        count: counts.get(key) ?? 0,
      });
    }
    return result;
  }, [history]);

  if (loadingQuests || loadingProgress || loadingHistory || loadingInsights) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground animate-pulse">Loading your adventure...</p>
        </div>
      </div>
    );
  }

  const availableCount = (quests ?? []).filter((quest) => !completedTodayQuestIds.has(quest.id)).length;
  const completedTodayCount = (quests?.length ?? 0) - availableCount;
  const completionRate = quests?.length
    ? Math.round((completedTodayCount / quests.length) * 100)
    : 0;
  const topQuests = insights?.topQuestsLast10Days ?? [];
  const hasCustomQuestToday = (quests ?? []).some((quest) => quest.category === "custom");
  const activeDays = dailyActivity.filter((d) => d.count > 0).length;
  const consistencyPct = Math.round((activeDays / 10) * 100);
  const maxDailyCount = Math.max(1, ...dailyActivity.map((d) => d.count));
  
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-10">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/70 backdrop-blur-md border-b border-border/60">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-display font-medium text-lg shadow-sm">
              S
            </div>
            <span className="font-display font-medium text-xl hidden sm:block">SideQuest</span>
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-muted-foreground hidden sm:inline-block">
              Hi, {user?.firstName || 'Adventurer'}
            </span>
            {user?.profileImageUrl && (
              <img 
                src={user.profileImageUrl} 
                alt="Profile" 
                className="w-8 h-8 rounded-full border border-border shadow-sm"
              />
            )}
            <Button variant="ghost" size="icon" onClick={() => logout()} title="Logout">
              <LogOut className="w-5 h-5 text-muted-foreground hover:text-destructive transition-colors" />
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-8">
        <section className="bg-card/80 border border-border/60 rounded-2xl p-4 md:p-5">
          <div className="flex items-start gap-3">
            <Quote className="w-5 h-5 text-accent mt-0.5" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.12em] text-muted-foreground">Gentle Nudge</p>
              <p className="text-base italic leading-relaxed text-muted-foreground">{dailyQuote}</p>
            </div>
          </div>
        </section>

        {/* Progress Section */}
        <section className="bg-card rounded-3xl p-6 md:p-8 shadow-md border border-border/60 relative overflow-hidden">
          {/* Decorative background blobs */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-secondary/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />
          
          <div className="relative z-10">
            <XPBar 
              currentXp={progress?.currentXp || 0} 
              nextLevelXp={progress?.nextLevelXp || ((progress?.level || 0) + 1) * 100}
              level={progress?.level || 0}
              streak={progress?.streak || 0}
            />
          </div>
          <div className="relative z-10 mt-5 flex justify-end">
            <Button
              variant="outline"
              size="sm"
              disabled={isResetting}
              onClick={() => {
                const ok = window.confirm(
                  "Reset your level, XP, streak, check-ins, and quest completion history?",
                );
                if (ok) resetProgress();
              }}
              className="text-xs"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              {isResetting ? "Resetting..." : "Start Fresh"}
            </Button>
          </div>
        </section>

        {/* Quests Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-display font-medium flex items-center gap-2">
              <LayoutDashboard className="w-6 h-6 text-primary" />
              Today's Quests
            </h2>
            <span className="text-sm text-muted-foreground font-medium bg-primary/18 px-3 py-1 rounded-full text-primary-foreground border border-primary/25">
              {availableCount} Available
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {quests?.map((quest, index) => (
                <QuestCard
                  key={quest.id} 
                  quest={quest} 
                  onComplete={completeQuest}
                  isPending={isCompleting}
                  isCompletedToday={completedTodayQuestIds.has(quest.id)}
                />
              ))}
            </AnimatePresence>
            
            {quests?.length === 0 && (
              <div className="col-span-full py-12 text-center bg-card rounded-2xl border border-dashed border-border">
                <p className="text-muted-foreground">No quests available right now. Check back later!</p>
              </div>
            )}
          </div>
        </section>

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-card/80 border border-border/60 rounded-2xl p-4">
            <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">Check-in Days</p>
            <p className="font-display text-3xl">{progress?.checkInDays ?? 0}</p>
          </div>
          <div className="bg-card/80 border border-border/60 rounded-2xl p-4">
            <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">Done Today</p>
            <p className="font-display text-3xl">{completedTodayCount}</p>
          </div>
          <div className="bg-card/80 border border-border/60 rounded-2xl p-4">
            <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">Daily Completion</p>
            <p className="font-display text-3xl">{completionRate}%</p>
          </div>
        </section>

        <section className="bg-card/80 border border-border/60 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl">Want to add a custom task?</h3>
            <span className="text-xs text-muted-foreground">1 per day • 10 XP</span>
          </div>
          {hasCustomQuestToday ? (
            <p className="text-sm text-muted-foreground">
              You already created today&apos;s custom task. It&apos;s included in today&apos;s quests.
            </p>
          ) : !showCustomTaskForm ? (
            <div>
              <Button size="sm" onClick={() => setShowCustomTaskForm(true)}>
                Yes, add one
              </Button>
            </div>
          ) : (
            <form
              className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!customTitle.trim()) return;
                createCustomQuest(
                  { title: customTitle.trim(), description: customDescription.trim() || undefined },
                  {
                    onSuccess: () => {
                      setCustomTitle("");
                      setCustomDescription("");
                      setShowCustomTaskForm(false);
                    },
                  },
                );
              }}
            >
              <input
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                maxLength={80}
                placeholder="Task title (e.g., 20-min focused reading)"
                className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
              />
              <input
                value={customDescription}
                onChange={(e) => setCustomDescription(e.target.value)}
                maxLength={160}
                placeholder="Optional note"
                className="h-10 rounded-lg border border-border bg-background px-3 text-sm"
              />
              <Button type="submit" disabled={isCreatingCustom || !customTitle.trim()}>
                {isCreatingCustom ? "Adding..." : "Add Task"}
              </Button>
            </form>
          )}
        </section>

        <section className="bg-card/80 border border-border/60 rounded-2xl p-5 space-y-5">
          <div className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-primary" />
            <h3 className="font-display text-2xl">Momentum Dashboard</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-background/30 border border-border/60 rounded-xl p-4">
              <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground mb-3">Consistency (10 Days)</p>
              <div className="flex items-center gap-4">
                <div
                  className="w-24 h-24 rounded-full grid place-items-center"
                  style={{
                    background: `conic-gradient(hsl(var(--primary)) ${consistencyPct}%, hsl(var(--muted)) ${consistencyPct}% 100%)`,
                  }}
                >
                  <div className="w-16 h-16 rounded-full bg-card grid place-items-center border border-border/60">
                    <span className="text-sm font-medium">{consistencyPct}%</span>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{activeDays}/10 active days</p>
                  <p className="text-lg font-display">Keep showing up</p>
                </div>
              </div>
            </div>

            <div className="bg-background/30 border border-border/60 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Activity className="w-4 h-4 text-primary" />
                <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">Daily Activity</p>
              </div>
              <div className="flex items-end justify-between gap-2">
                {dailyActivity.map((day, idx) => {
                  const height = Math.max(6, Math.round((day.count / maxDailyCount) * 38));
                  return (
                    <div key={`${day.label}-${idx}`} className="flex flex-col items-center gap-1">
                      <div className="w-4 rounded-md bg-primary/80" style={{ height }} />
                      <span className="text-[10px] text-muted-foreground">{day.label[0]}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-primary" />
              <p className="text-xs uppercase tracking-[0.12em] text-muted-foreground">Most Completed Tasks (10 Days)</p>
            </div>
            {topQuests.length === 0 ? (
              <p className="text-muted-foreground text-sm">Complete a few tasks to unlock your trend view.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {topQuests.slice(0, 3).map((item, idx) => (
                  <div key={item.questId} className="bg-background/30 border border-border/60 rounded-xl p-3">
                    <p className="text-xs text-muted-foreground mb-1">#{idx + 1} this period</p>
                    <p className="text-sm font-medium text-foreground line-clamp-2">{item.title}</p>
                    <p className="text-xs text-muted-foreground mt-2">{item.count} completions</p>
                  </div>
                ))}
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Total completions in last 10 days: {insights?.completedLast10Days ?? 0}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
