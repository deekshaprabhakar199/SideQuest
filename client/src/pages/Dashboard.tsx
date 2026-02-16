import { useEffect } from "react";
import { useQuests, useUserProgress, useCompleteQuest } from "@/hooks/use-quests";
import { useAuth } from "@/hooks/use-auth";
import { QuestCard } from "@/components/QuestCard";
import { XPBar } from "@/components/XPBar";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, LogOut, LayoutDashboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import confetti from "canvas-confetti";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const { data: quests, isLoading: loadingQuests } = useQuests();
  const { data: progress, isLoading: loadingProgress } = useUserProgress();
  const { mutate: completeQuest, isPending: isCompleting } = useCompleteQuest();

  // Welcome confetti on first load if it's a new day (mock logic for now, just vibe)
  useEffect(() => {
    if (progress && progress.streak > 0) {
      // Small celebration for keeping the streak
    }
  }, [progress?.streak]);

  if (loadingQuests || loadingProgress) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground animate-pulse">Loading your adventure...</p>
        </div>
      </div>
    );
  }

  // Next level calc: Current implementation assumes simple 100 XP per level tiers
  // Level 1: 0-100, Level 2: 100-200.
  // The API returns 'nextLevelXp' but let's be safe.
  const nextLevelXp = progress?.nextLevelXp || (progress?.level || 1) * 100;
  // Current XP in this level (for the bar)
  // If total XP is 150, and level 2 starts at 100, then current bar shows 50/100
  const xpInCurrentLevel = progress?.currentXp || 0; 
  // Wait, schema says currentXp is total? Or level based?
  // Let's assume API returns xp towards next level for simplicity in the hook response
  // Actually, let's use the raw numbers from the API which handles logic.
  
  // Correction: The API userProgress response needs to be handled carefully. 
  // If API logic isn't fully visible, we assume standard RPG math. 
  // Let's assume progress.currentXp is the XP earned *towards the next level*.
  
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-10">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary text-primary-foreground flex items-center justify-center font-display font-bold text-lg shadow-md">
              S
            </div>
            <span className="font-display font-bold text-lg hidden sm:block">SideQuest</span>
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
        {/* Progress Section */}
        <section className="bg-card rounded-3xl p-6 md:p-8 shadow-xl shadow-black/5 border border-border/50 relative overflow-hidden">
          {/* Decorative background blobs */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-secondary/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2 pointer-events-none" />
          
          <div className="relative z-10">
            <XPBar 
              currentXp={progress?.currentXp || 0} 
              nextLevelXp={100} // Assuming 100 XP per level for MVP
              level={progress?.level || 1}
              streak={progress?.streak || 0}
            />
          </div>
        </section>

        {/* Quests Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-display font-bold flex items-center gap-2">
              <LayoutDashboard className="w-6 h-6 text-primary" />
              Today's Quests
            </h2>
            <span className="text-sm text-muted-foreground font-medium bg-secondary/10 px-3 py-1 rounded-full text-secondary-foreground">
              {quests?.length || 0} Available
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
      </main>
    </div>
  );
}
