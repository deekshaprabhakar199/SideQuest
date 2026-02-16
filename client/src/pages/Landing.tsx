import { useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Gamepad2, Sparkles, Trophy, Zap } from "lucide-react";

export default function Landing() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitAuth = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const endpoint = mode === "login" ? "/api/login" : "/api/register";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email,
          password,
          firstName,
          lastName,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({ message: "Request failed" }));
        throw new Error(data.message || "Request failed");
      }

      window.location.href = "/";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden font-sans">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-3xl h-[380px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[220px] h-[220px] bg-primary/8 rounded-full blur-[100px] pointer-events-none" />

      {/* Navbar */}
      <nav className="relative z-10 p-6 flex justify-between items-center max-w-6xl mx-auto w-full">
        <div className="flex items-center gap-2 font-display font-medium text-2xl tracking-normal">
          <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-white shadow-md shadow-primary/20">
            <Gamepad2 className="w-5 h-5" />
          </div>
          SideQuest
        </div>
        <Button
          onClick={() => setMode(mode === "login" ? "register" : "login")}
          variant="outline"
          className="hidden sm:flex hover:bg-primary/5"
        >
          {mode === "login" ? "Create account" : "Sign in"}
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
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-card/70 border border-border text-sm font-medium text-accent mb-4">
            <Sparkles className="w-4 h-4 fill-current" />
            <span>Gamify your daily life</span>
          </div>

          <h1 className="font-display text-4xl md:text-6xl font-medium tracking-normal leading-[1.15]">
            Turn your chores into <br />
            <span className="text-gradient">Epic Adventures</span>
          </h1>

          <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            SideQuest transforms your daily to-do list into a role-playing game. 
            Earn XP, level up, and build streaks just by living your life.
          </p>

          <form onSubmit={submitAuth} className="max-w-md mx-auto w-full bg-card/90 border border-border rounded-2xl p-5 text-left shadow-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-2xl font-medium text-foreground">
                {mode === "login" ? "Sign In" : "Create Account"}
              </h2>
              <button
                type="button"
                className="text-sm text-primary font-medium hover:underline"
                onClick={() => setMode(mode === "login" ? "register" : "login")}
              >
                {mode === "login" ? "Need an account?" : "Have an account?"}
              </button>
            </div>

            {mode === "register" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                <input
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="First name"
                  className="h-11 rounded-lg border border-border bg-background px-3 text-foreground outline-none focus:ring-2 focus:ring-primary/30"
                />
                <input
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Last name"
                  className="h-11 rounded-lg border border-border bg-background px-3 text-foreground outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            )}

            <div className="space-y-3">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                className="w-full h-11 rounded-lg border border-border bg-background px-3 text-foreground outline-none focus:ring-2 focus:ring-primary/30"
              />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === "register" ? "Password (min 8 chars)" : "Password"}
                className="w-full h-11 rounded-lg border border-border bg-background px-3 text-foreground outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            {error && <p className="text-sm text-destructive mt-3">{error}</p>}

            <Button
              size="lg"
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-4 h-12 rounded-xl shadow-md shadow-accent/20 bg-accent text-accent-foreground hover:bg-accent/90 border-none"
            >
              {isSubmitting ? "Please wait..." : mode === "login" ? "Start Your Adventure" : "Create and Start"}
            </Button>
          </form>
        </motion.div>

        {/* Feature Cards Preview */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.7 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-16 w-full"
        >
          {[
            { icon: Zap, title: "Complete Tasks", desc: "Get things done and earn XP instantly." },
            { icon: Trophy, title: "Level Up", desc: "Watch your stats grow as you improve." },
            { icon: Sparkles, title: "Build Streaks", desc: "Keep the flame alive every day." },
          ].map((feature, i) => (
            <div key={i} className="glass-card p-5 rounded-2xl text-left hover:border-primary/25 transition-colors">
              <div className="w-11 h-11 rounded-lg bg-primary/15 flex items-center justify-center text-primary mb-4">
                <feature.icon className="w-6 h-6" />
              </div>
              <h3 className="font-display font-medium text-xl mb-2">{feature.title}</h3>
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
