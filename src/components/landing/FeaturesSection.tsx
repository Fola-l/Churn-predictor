import {
  BarChart3, Layers, ShieldCheck, SlidersHorizontal,
  AlertCircle, Download, GitMerge, Clock,
} from "lucide-react";

const features = [
  {
    icon: <GitMerge className="w-5 h-5" />,
    color: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    title: "4-Model Ensemble",
    desc: "Decision Tree, Gradient Boosting, Logistic Regression, and Random Forest run simultaneously on every request.",
  },
  {
    icon: <BarChart3 className="w-5 h-5" />,
    color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
    title: "Agreement Score",
    desc: "Instantly see how many models agree — High (≥75%), Medium (50–74%), or Low — so you know when to trust a prediction.",
  },
  {
    icon: <SlidersHorizontal className="w-5 h-5" />,
    color: "text-violet-400 bg-violet-500/10 border-violet-500/20",
    title: "Scrubable Inputs",
    desc: "Drag any numeric field left or right to scrub values in real time. Every change fires a live prediction update on demand.",
  },
  {
    icon: <Layers className="w-5 h-5" />,
    color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
    title: "Batch Playground",
    desc: "Paste a JSON array of any size. Results render as a per-row verdict table with model-level columns.",
  },
  {
    icon: <ShieldCheck className="w-5 h-5" />,
    color: "text-rose-400 bg-rose-500/10 border-rose-500/20",
    title: "Secured by Supabase",
    desc: "JWT-based authentication powered by Supabase. Sessions are persisted server-side — no rolling your own auth.",
  },
  {
    icon: <AlertCircle className="w-5 h-5" />,
    color: "text-orange-400 bg-orange-500/10 border-orange-500/20",
    title: "Smart Error Handling",
    desc: "Friendly toast notifications with collapsible raw server errors. Zero cryptic stack traces in production.",
  },
  {
    icon: <Clock className="w-5 h-5" />,
    color: "text-cyan-400 bg-cyan-500/10 border-cyan-500/20",
    title: "Real-time Inference",
    desc: "Each single-record prediction round-trips to your Flask model server in under 200ms on a local network.",
  },
  {
    icon: <Download className="w-5 h-5" />,
    color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
    title: "Configurable Endpoint",
    desc: "One env variable — VITE_API_BASE_URL — to switch between local Flask, staging, or production.",
  },
];

export function FeaturesSection() {
  return (
    <section id="features" className="py-24 bg-slate-900/50 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 md:px-8">
        <div className="text-center mb-14">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 mb-4">
            <span className="text-xs font-mono text-emerald-300 uppercase tracking-widest">Features</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Everything you need to{" "}
            <span className="bg-gradient-to-r from-emerald-400 to-blue-400 bg-clip-text text-transparent">
              understand churn.
            </span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg">
            A tightly integrated set of tools that take you from raw customer data to actionable retention signals.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f) => (
            <div
              key={f.title}
              className="group rounded-xl border border-slate-800 bg-slate-950 p-5 hover:border-slate-600 hover:-translate-y-1 transition-all duration-300"
            >
              <div className={`inline-flex p-2.5 rounded-lg border mb-4 ${f.color}`}>
                {f.icon}
              </div>
              <h3 className="font-semibold text-white mb-2 text-sm group-hover:text-blue-300 transition-colors">
                {f.title}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
