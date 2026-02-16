import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Gamepad2, Sparkles, Trophy, Zap } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden font-sans">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[500px] bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[300px] h-[300px] bg-secondary/10 rounded-full blur-[80px] pointer-events-none" />

      {/* Navbar */}
      <nav className="relative z-10 p-6 flex justify-between items-center max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2 font-display font-bold text-2xl tracking-tight">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-700 flex items-center justify-center text-white shadow-lg shadow-primary/30">
            <Gamepad2 className="w-6 h-6" />
          </div>
          SideQuest
        </div>
        <Button onClick={handleLogin} variant="outline" className="hidden sm:flex hover:bg-primary/5">
          Login
        </Button>
      </nav>

      {/* Hero Content */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center relative z-10 max-w-4xl mx-auto w-full pb-20">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-border shadow-sm text-sm font-semibold text-primary mb-4 animate-float">
            <Sparkles className="w-4 h-4 fill-current" />
            <span>Gamify your daily life</span>
          </div>

          <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]">
            Turn your chores into <br />
            <span className="text-gradient">Epic Adventures</span>
          </h1>

          <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            SideQuest transforms your daily to-do list into a role-playing game. 
            Earn XP, level up, and build streaks just by living your life.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <Button 
              size="lg" 
              onClick={handleLogin}
              className="w-full sm:w-auto px-8 h-14 text-lg rounded-full shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/40 hover:-translate-y-1 transition-all duration-300 bg-gradient-to-r from-primary to-purple-600 border-none"
            >
              Start Your Adventure
            </Button>
            <Button 
              variant="outline" 
              size="lg" 
              className="w-full sm:w-auto px-8 h-14 text-lg rounded-full border-2 hover:bg-secondary/5"
            >
              Learn More
            </Button>
          </div>
        </motion.div>

        {/* Feature Cards Preview */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.8 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20 w-full"
        >
          {[
            { icon: Zap, title: "Complete Tasks", desc: "Get things done and earn XP instantly." },
            { icon: Trophy, title: "Level Up", desc: "Watch your stats grow as you improve." },
            { icon: Sparkles, title: "Build Streaks", desc: "Keep the flame alive every day." },
          ].map((feature, i) => (
            <div key={i} className="glass-card p-6 rounded-2xl text-left hover:border-primary/30 transition-colors">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary mb-4">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="font-display font-bold text-lg mb-2">{feature.title}</h3>
              <p className="text-muted-foreground text-sm">{feature.desc}</p>
            </div>
          ))}
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-sm text-muted-foreground relative z-10">
        <p>&copy; {new Date().getFullYear()} SideQuest. All rights reserved.</p>
      </footer>
    </div>
  );
}
