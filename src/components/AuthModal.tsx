import React, { useState } from "react";
import { X, Mail, Lock, Eye, EyeOff, Loader2, BrainCircuit } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Props {
  onClose: () => void;
  defaultTab?: "login" | "register";
  onSuccess?: () => void;
}

export function AuthModal({ onClose, defaultTab = "login", onSuccess }: Props) {
  const { signIn, signUp } = useAuth();
  const [tab, setTab] = useState<"login" | "register">(defaultTab);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const reset = () => { setError(null); setSuccessMsg(null); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { setError("Email and password are required."); return; }
    setLoading(true); reset();

    if (tab === "login") {
      const { error: err } = await signIn(email, password);
      if (err) { setError(err); setLoading(false); return; }
      onSuccess?.();
      onClose();
    } else {
      const { error: err } = await signUp(email, password);
      if (err) { setError(err); setLoading(false); return; }
      setSuccessMsg("Check your email to confirm your account, then sign in.");
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backdropFilter: "blur(8px)", background: "rgba(2,6,23,0.7)" }}
    >
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative w-full max-w-md animate-scale-in">
        <div className="absolute -inset-px rounded-2xl bg-gradient-to-br from-blue-500/40 via-indigo-500/20 to-emerald-500/40 blur-sm" />

        <div className="relative rounded-2xl bg-slate-950 border border-slate-800 shadow-2xl overflow-hidden">
          <div className="bg-gradient-to-r from-blue-600/20 to-indigo-600/20 border-b border-slate-800 px-6 pt-6 pb-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-blue-500/20">
                  <BrainCircuit className="w-5 h-5 text-blue-400" />
                </div>
                <span className="font-bold text-white font-mono tracking-tight">ChurnLab</span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex gap-1 bg-slate-900/60 rounded-lg p-1">
              {(["login", "register"] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => { setTab(t); reset(); }}
                  className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${
                    tab === t
                      ? "bg-blue-600 text-white shadow-md"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {t === "login" ? "Sign In" : "Register"}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-9 bg-slate-900 border-slate-700 text-white placeholder:text-slate-600 focus-visible:ring-blue-500/50"
                  autoFocus
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400 uppercase tracking-wider">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input
                  type={showPw ? "text" : "password"}
                  placeholder={tab === "register" ? "Min 6 characters" : "••••••••"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-9 pr-10 bg-slate-900 border-slate-700 text-white placeholder:text-slate-600 focus-visible:ring-blue-500/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-2 text-xs text-red-400">
                {error}
              </div>
            )}
            {successMsg && (
              <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 text-xs text-emerald-400">
                {successMsg}
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 hover:bg-blue-500 text-white shadow-lg gap-2 h-10"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> {tab === "login" ? "Signing in…" : "Creating account…"}</>
              ) : (
                tab === "login" ? "Sign In → Launch App" : "Create Account"
              )}
            </Button>

            <p className="text-center text-xs text-slate-500">
              {tab === "login" ? "No account? " : "Already have one? "}
              <button
                type="button"
                onClick={() => { setTab(tab === "login" ? "register" : "login"); reset(); }}
                className="text-blue-400 hover:text-blue-300 underline underline-offset-2"
              >
                {tab === "login" ? "Register" : "Sign in"}
              </button>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
