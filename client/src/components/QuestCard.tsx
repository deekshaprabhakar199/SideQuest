import { motion } from "framer-motion";
import { Zap, Footprints, CheckCircle2, Briefcase, Smile, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Quest } from "@shared/schema";
import { cn } from "@/lib/utils";

interface QuestCardProps {
  quest: Quest;
  onComplete: (id: number) => void;
  isPending: boolean;
  disabled?: boolean;
}

const icons: Record<string, any> = {
  quick_win: Zap,
  movement: Footprints,
  productivity: Briefcase,
  mood: Smile,
  default: Sparkles
};

const categoryColors: Record<string, string> = {
  quick_win: "bg-blue-100 text-blue-600 border-blue-200",
  movement: "bg-emerald-100 text-emerald-600 border-emerald-200",
  productivity: "bg-purple-100 text-purple-600 border-purple-200",
  mood: "bg-amber-100 text-amber-600 border-amber-200",
  default: "bg-slate-100 text-slate-600 border-slate-200"
};

export function QuestCard({ quest, onComplete, isPending, disabled }: QuestCardProps) {
  const Icon = icons[quest.category] || icons.default;
  const colorClass = categoryColors[quest.category] || categoryColors.default;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group relative overflow-hidden bg-card rounded-2xl border border-border/50 shadow-sm hover:shadow-lg transition-all duration-300"
    >
      <div className="p-5 flex items-start gap-4">
        {/* Icon Badge */}
        <div className={cn("p-3 rounded-xl border-2 shrink-0", colorClass)}>
          <Icon className="w-6 h-6" />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="font-display text-lg font-bold text-foreground leading-tight mb-1 group-hover:text-primary transition-colors">
            {quest.title}
          </h3>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {quest.description || "Complete this task to earn XP!"}
          </p>
          
          <div className="mt-4 flex items-center justify-between">
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold bg-secondary/10 text-secondary-foreground border border-secondary/20">
              +{quest.xp} XP
            </span>
            
            <Button
              size="sm"
              onClick={() => onComplete(quest.id)}
              disabled={isPending || disabled}
              className={cn(
                "rounded-full font-bold transition-all duration-300",
                isPending ? "opacity-80" : "hover:scale-105 active:scale-95"
              )}
            >
              {isPending ? (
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
      <div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
    </motion.div>
  );
}
