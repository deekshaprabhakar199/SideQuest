import { motion } from "framer-motion";
import { Zap, Footprints, CheckCircle2, Briefcase, Smile, Sparkles, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Quest } from "@shared/schema";
import { cn } from "@/lib/utils";

interface QuestCardProps {
  quest: Quest;
  onComplete: (id: number) => void;
  isPending: boolean;
  disabled?: boolean;
  isCompletedToday?: boolean;
}

const icons: Record<string, any> = {
  quick_win: Zap,
  movement: Footprints,
  productivity: Briefcase,
  mood: Smile,
  default: Sparkles
};

const categoryColors: Record<string, string> = {
  quick_win: "bg-primary/18 text-primary-foreground border-primary/30",
  movement: "bg-primary/25 text-foreground border-primary/40",
  productivity: "bg-primary/20 text-primary-foreground border-primary/35",
  mood: "bg-primary/16 text-primary-foreground border-primary/28",
  default: "bg-muted text-muted-foreground border-border"
};

export function QuestCard({ quest, onComplete, isPending, disabled, isCompletedToday }: QuestCardProps) {
  const Icon = icons[quest.category] || icons.default;
  const colorClass = categoryColors[quest.category] || categoryColors.default;
  const isLocked = Boolean(isCompletedToday);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.25 }}
      className="group relative overflow-hidden bg-card rounded-2xl border border-border/70 shadow-sm hover:shadow-md transition-all duration-300"
    >
      <div className="p-5 flex items-start gap-4">
        {/* Icon Badge */}
        <div className={cn("p-3 rounded-xl border-2 shrink-0", colorClass)}>
          <Icon className="w-6 h-6" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="font-display text-xl font-medium text-foreground leading-tight mb-1 group-hover:text-primary transition-colors">
            {quest.title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {quest.description || "Complete this task to earn XP!"}
          </p>
          
          <div className="mt-4 flex items-center justify-between">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-primary/20 text-primary-foreground border border-primary/30">
              +{quest.xp} XP
            </span>
            
            <Button
              size="sm"
              onClick={() => onComplete(quest.id)}
              disabled={isPending || disabled || isLocked}
              className={cn(
                "rounded-full font-medium transition-all duration-300",
                isLocked ? "bg-muted text-muted-foreground hover:bg-muted cursor-not-allowed" : "",
                isPending ? "opacity-80" : "hover:-translate-y-0.5"
              )}
            >
              {isLocked ? (
                <>
                  Completed
                  <Lock className="w-4 h-4 ml-1.5" />
                </>
              ) : isPending ? (
                <span className="animate-pulse">Completing...</span>
              ) : (
                <>
                  Complete
                  <CheckCircle2 className="w-4 h-4 ml-1.5" />
                </>
              )}
            </Button>
          </div>
        </div>
      </div>
      
      {/* Decorative gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-transparent to-primary/8 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </motion.div>
  );
}
