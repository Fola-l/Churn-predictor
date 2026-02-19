import { BrainCircuit, Github } from "lucide-react";

export function Footer() {
  const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

  const links = [
    { label: "About", id: "about" },
    { label: "Features", id: "features" },
    { label: "How it Works", id: "how-it-works" },
    { label: "Contact", id: "contact" },
  ];

  return (
    <footer className="bg-slate-950 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 md:px-8 py-12">
        <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-8 mb-10">
          {/* Brand */}
          <div className="flex flex-col items-center md:items-start gap-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-blue-500/20 border border-blue-500/30">
                <BrainCircuit className="w-5 h-5 text-blue-400" />
              </div>
              <span className="font-bold text-white font-mono tracking-tight text-lg">ChurnLab</span>
            </div>
            <p className="text-xs text-slate-500 max-w-xs text-center md:text-left leading-relaxed">
              Multi-model customer churn prediction. Built with React, Flask, and Supabase.
            </p>
          </div>

          {/* Links */}
          <nav className="flex flex-wrap justify-center gap-6">
            {links.map((l) => (
              <button
                key={l.id}
                onClick={() => scrollTo(l.id)}
                className="text-sm text-slate-500 hover:text-white transition-colors"
              >
                {l.label}
              </button>
            ))}
          </nav>

          {/* GitHub */}
          <a
            href="https://github.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-sm text-slate-500 hover:text-white border border-slate-800 hover:border-slate-600 rounded-lg px-4 py-2 transition-all"
          >
            <Github className="w-4 h-4" />
            Source
          </a>
        </div>

        {/* Divider */}
        <div className="h-px bg-slate-800 mb-6" />

        <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-slate-600">
            © {new Date().getFullYear()} ChurnLab. All rights reserved.
          </p>
          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-700 font-mono">
              Powered by Flask · scikit-learn · Supabase
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
