import { motion } from "framer-motion";
import { Flame, Star, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

interface XPBarProps {
  currentXp: number;
  nextLevelXp: number;
  level: number;
  streak: number;
  className?: string;
}

export function XPBar({ currentXp, nextLevelXp, level, streak, className }: XPBarProps) {
  const levelSize = 100;
  const effectiveNextLevelXp = Math.max(nextLevelXp, level * levelSize);
  const currentLevelStartXp = Math.max(0, effectiveNextLevelXp - levelSize);
  const xpIntoCurrentLevel = Math.max(0, currentXp - currentLevelStartXp);
  const clampedXpIntoLevel = Math.min(levelSize, xpIntoCurrentLevel);
  const percentage = Math.min((clampedXpIntoLevel / levelSize) * 100, 100);
  const remainingXp = Math.max(0, effectiveNextLevelXp - currentXp);
  
  return (
    <div className={cn("w-full space-y-4", className)}>
      <div className="flex items-end justify-between px-1">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-xl bg-accent flex items-center justify-center shadow-md shadow-accent/20 border border-foreground/20">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs font-black px-2 py-0.5 rounded-full border-2 border-background shadow-sm">
              LVL {level}
            </div>
          </div>
          <div>
            <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-[0.12em]">Current Level</h2>
            <p className="font-display text-3xl font-medium text-accent leading-none">
              Level {level}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end">
          <div className={cn(
            "flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium border transition-colors duration-300",
            streak > 0 
              ? "bg-accent/20 text-accent border-accent/45 shadow-sm" 
              : "bg-muted text-muted-foreground border-border"
          )}>
            <Flame className={cn(
              "w-4 h-4",
              streak > 0 && "fill-current"
            )} />
            <span>{streak} Day Streak</span>
          </div>
        </div>
      </div>

      <div className="relative h-6 bg-background/60 rounded-full overflow-hidden border border-border">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10 bg-[length:10px_10px] bg-[linear-gradient(45deg,#fff_25%,transparent_25%,transparent_75%,#fff_75%,#fff),linear-gradient(45deg,#fff_25%,transparent_25%,transparent_75%,#fff_75%,#fff)]" />
        
        {/* Progress Fill */}
        <motion.div 
          className="absolute top-0 left-0 h-full bg-accent rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ type: "spring", stiffness: 50, damping: 15 }}
        >
          {/* Shimmer Effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-foreground/20 to-transparent w-full -translate-x-full animate-[shimmer_2.8s_infinite]" />
        </motion.div>

        {/* Text Overlay */}
        <div className="absolute inset-0 flex items-center justify-center text-xs font-medium text-white/95 z-10">
          {clampedXpIntoLevel} / {levelSize} XP
        </div>
      </div>
      
      <p className="text-center text-xs text-muted-foreground">
        <Star className="w-3 h-3 inline-block mr-1 text-accent fill-accent" />
        Earn {remainingXp} more XP to reach Level {level + 1}
      </p>
    </div>
  );
}
