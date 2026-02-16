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
  // Calculate percentage, max out at 100% to prevent overflow
  const percentage = Math.min((currentXp / 100) * 100, 100); 
  // Simplified logic: Assuming levels are every 100 XP for the MVP as per prompt
  // In a real app, you'd calculate this based on a curve.
  
  return (
    <div className={cn("w-full space-y-4", className)}>
      <div className="flex items-end justify-between px-1">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-purple-700 flex items-center justify-center shadow-lg shadow-primary/25 border-2 border-white/20">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div className="absolute -top-2 -right-2 bg-secondary text-secondary-foreground text-xs font-black px-2 py-0.5 rounded-full border-2 border-background shadow-sm">
              LVL {level}
            </div>
          </div>
          <div>
            <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wider">Current Level</h2>
            <p className="font-display text-2xl font-bold text-foreground leading-none">
              Level {level}
            </p>
          </div>
        </div>

        <div className="flex flex-col items-end">
          <div className={cn(
            "flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-bold border transition-colors duration-300",
            streak > 0 
              ? "bg-orange-50 text-orange-600 border-orange-200 shadow-sm" 
              : "bg-slate-50 text-slate-400 border-slate-200"
          )}>
            <Flame className={cn(
              "w-4 h-4",
              streak > 0 && "fill-current animate-pulse"
            )} />
            <span>{streak} Day Streak</span>
          </div>
        </div>
      </div>

      <div className="relative h-6 bg-slate-100 rounded-full overflow-hidden shadow-inner border border-slate-200">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-30 bg-[length:10px_10px] bg-[linear-gradient(45deg,#000_25%,transparent_25%,transparent_75%,#000_75%,#000),linear-gradient(45deg,#000_25%,transparent_25%,transparent_75%,#000_75%,#000)]" />
        
        {/* Progress Fill */}
        <motion.div 
          className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-purple-500 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ type: "spring", stiffness: 50, damping: 15 }}
        >
          {/* Shimmer Effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent w-full -translate-x-full animate-[shimmer_2s_infinite]" />
        </motion.div>

        {/* Text Overlay */}
        <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white drop-shadow-md z-10">
          {currentXp} / {nextLevelXp} XP
        </div>
      </div>
      
      <p className="text-center text-xs text-muted-foreground">
        <Star className="w-3 h-3 inline-block mr-1 text-secondary fill-secondary" />
        Earn {nextLevelXp - currentXp} more XP to reach Level {level + 1}
      </p>
    </div>
  );
}
