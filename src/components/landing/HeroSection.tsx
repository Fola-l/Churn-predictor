import { useEffect, useState, useRef } from "react";
import { ArrowRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

interface Stripe {
  x: number;
  height: number;
  opacity: number;
  delay: number;
}

interface BinaryChar {
  char: string;
  x: number;
  y: number;
  speed: number;
}

class TextScramble {
  el: HTMLElement;
  chars = "!<>-_\\/[]{}—=+*^?#01";
  queue: { from: string; to: string; start: number; end: number; char?: string }[] = [];
  frame = 0;
  frameRequest = 0;
  resolve: () => void = () => {};

  constructor(el: HTMLElement) {
    this.el = el;
    this.update = this.update.bind(this);
  }

  setText(newText: string) {
    const old = this.el.innerText;
    const len = Math.max(old.length, newText.length);
    const p = new Promise<void>((r) => (this.resolve = r));
    this.queue = [];
    for (let i = 0; i < len; i++) {
      const start = Math.floor(Math.random() * 30);
      this.queue.push({ from: old[i] || "", to: newText[i] || "", start, end: start + Math.floor(Math.random() * 30) });
    }
    cancelAnimationFrame(this.frameRequest);
    this.frame = 0;
    this.update();
    return p;
  }

  update() {
    let out = "", complete = 0;
    for (let i = 0; i < this.queue.length; i++) {
      const q = this.queue[i];
      if (this.frame >= q.end) { complete++; out += q.to; }
      else if (this.frame >= q.start) {
        if (!q.char || Math.random() < 0.28) { q.char = this.chars[Math.floor(Math.random() * this.chars.length)]; }
        out += `<span style="color:#60a5fa;opacity:0.6">${q.char}</span>`;
      } else { out += q.from; }
    }
    this.el.innerHTML = out;
    if (complete === this.queue.length) this.resolve();
    else { this.frameRequest = requestAnimationFrame(this.update); this.frame++; }
  }
}

interface Props {
  onOpenAuth: (tab: "login" | "register") => void;
}

export function HeroSection({ onOpenAuth }: Props) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stripes] = useState<Stripe[]>(() =>
    Array.from({ length: 40 }, (_, i) => ({
      x: (i / 40) * 100,
      height: 30 + Math.random() * 70,
      opacity: 0.03 + Math.random() * 0.08,
      delay: Math.random() * 3,
    }))
  );
  const [chars, setChars] = useState<BinaryChar[]>([]);
  const [activeIdx, setActiveIdx] = useState<Set<number>>(new Set());
  const titleRef = useRef<HTMLHeadingElement>(null);
  const scramblerRef = useRef<TextScramble | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setChars(
      Array.from({ length: 80 }, () => ({
        char: Math.random() > 0.5 ? "1" : "0",
        x: Math.random() * 100,
        y: Math.random() * 100,
        speed: 0.04 + Math.random() * 0.12,
      }))
    );
  }, []);

  useEffect(() => {
    const id = setInterval(() => {
      const s = new Set<number>();
      for (let i = 0; i < 5; i++) s.add(Math.floor(Math.random() * chars.length));
      setActiveIdx(s);
    }, 80);
    return () => clearInterval(id);
  }, [chars.length]);

  useEffect(() => {
    let raf: number;
    const tick = () => {
      setChars((prev) =>
        prev.map((c) => ({
          ...c, y: c.y + c.speed,
          ...(c.y >= 105 && { y: -5, x: Math.random() * 100, char: Math.random() > 0.5 ? "1" : "0" }),
        }))
      );
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (titleRef.current && !scramblerRef.current) {
      scramblerRef.current = new TextScramble(titleRef.current);
      setMounted(true);
    }
  }, []);

  useEffect(() => {
    if (!mounted || !scramblerRef.current) return;
    const phrases = ["Predict Churn.", "Compare Models.", "Retain Customers.", "Ship Smarter."];
    let i = 0;
    const next = () => {
      scramblerRef.current!.setText(phrases[i]).then(() => setTimeout(next, 2500));
      i = (i + 1) % phrases.length;
    };
    next();
  }, [mounted]);

  return (
    <section className="relative min-h-screen bg-slate-950 flex flex-col items-center justify-center overflow-hidden pt-16">
      {/* Vertical stripes (Braintrust-style) */}
      <div className="absolute inset-0 pointer-events-none">
        {stripes.map((s, i) => (
          <div
            key={i}
            className="absolute top-0 bottom-0 w-px"
            style={{
              left: `${s.x}%`,
              background: `rgba(148,163,184,${s.opacity})`,
              animationDelay: `${s.delay}s`,
            }}
          />
        ))}
      </div>

      {/* Binary rain */}
      <div className="absolute inset-0 pointer-events-none">
        {chars.map((c, i) => (
          <span
            key={i}
            className="absolute select-none font-mono"
            style={{
              left: `${c.x}%`,
              top: `${c.y}%`,
              transform: "translate(-50%,-50%)",
              color: activeIdx.has(i) ? "#34d399" : "rgba(148,163,184,0.12)",
              textShadow: activeIdx.has(i) ? "0 0 8px rgba(52,211,153,0.5)" : "none",
              fontSize: "0.8rem",
              opacity: activeIdx.has(i) ? 0.85 : 0.3,
              willChange: "top",
              transition: "color 0.1s",
            }}
          >
            {c.char}
          </span>
        ))}
      </div>

      {/* Radial glow */}
      <div className="absolute inset-0 pointer-events-none"
        style={{ background: "radial-gradient(ellipse 80% 50% at 50% 60%, rgba(59,130,246,0.08) 0%, transparent 70%)" }} />

      {/* Content */}
      <div className="relative z-10 text-center px-4 max-w-4xl mx-auto">
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1.5 mb-8 animate-fade-up">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-xs font-mono text-blue-300 tracking-widest uppercase">ML Prediction Dashboard</span>
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        </div>

        <h1
          ref={titleRef}
          className="text-5xl md:text-7xl font-bold text-white mb-4 font-mono tracking-tight leading-none"
          style={{ minHeight: "1.2em" }}
        >
          Predict Churn.
        </h1>

        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-up" style={{ animationDelay: "0.2s" }}>
          Run real-time customer churn predictions across{" "}
          <span className="text-white font-semibold">4 ML models simultaneously</span>.
          Compare results, measure model agreement, and act before customers leave.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center items-center animate-fade-up" style={{ animationDelay: "0.35s" }}>
          {user ? (
            <Button
              size="lg"
              onClick={() => navigate("/app")}
              className="bg-blue-600 hover:bg-blue-500 text-white px-8 gap-2 shadow-xl shadow-blue-600/25 h-12"
            >
              Open Prediction Lab <ArrowRight className="w-4 h-4" />
            </Button>
          ) : (
            <>
              <Button
                size="lg"
                onClick={() => onOpenAuth("register")}
                className="bg-blue-600 hover:bg-blue-500 text-white px-8 gap-2 shadow-xl shadow-blue-600/25 h-12"
              >
                Get started free <ArrowRight className="w-4 h-4" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={() => onOpenAuth("login")}
                className="border-slate-700 text-slate-300 hover:text-white hover:border-slate-500 gap-2 h-12"
              >
                <Play className="w-4 h-4" /> Sign in
              </Button>
            </>
          )}
        </div>

        {/* Stat bar */}
        <div className="mt-16 grid grid-cols-3 gap-4 max-w-lg mx-auto animate-fade-up" style={{ animationDelay: "0.5s" }}>
          {[
            { value: "4", label: "ML Models" },
            { value: "Real-time", label: "Inference" },
            { value: "100%", label: "Open source" },
          ].map((s) => (
            <div key={s.label} className="rounded-xl border border-slate-800 bg-slate-900/50 py-3 px-2">
              <p className="text-xl font-bold text-white font-mono">{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 pointer-events-none"
        style={{ background: "linear-gradient(to bottom, transparent, rgb(2,6,23))" }} />
    </section>
  );
}
