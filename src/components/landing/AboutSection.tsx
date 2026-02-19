import { BrainCircuit, Target, Zap, GitCompare } from "lucide-react";

export function AboutSection() {
  const pillars = [
    {
      icon: <Target className="w-5 h-5" />,
      color: "text-blue-400 bg-blue-500/10 border-blue-500/20",
      title: "Precision at Scale",
      body: "We built ChurnLab on the premise that identifying at-risk customers shouldn't require a data science team. Four battle-tested models run in parallel so no signal is missed.",
    },
    {
      icon: <GitCompare className="w-5 h-5" />,
      color: "text-violet-400 bg-violet-500/10 border-violet-500/20",
      title: "Model Transparency",
      body: "Every prediction shows you which models agree and by how much. The agreement score gives you instant confidence calibration — no black boxes.",
    },
    {
      icon: <Zap className="w-5 h-5" />,
      color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
      title: "Zero Infrastructure",
      body: "Point the frontend at your Flask endpoint and go. No cloud setup, no data pipelines. Works with any scikit-learn model you've already trained.",
    },
  ];

  return (
    <section id="about" className="py-24 bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 md:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left: Text */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 mb-6">
              <BrainCircuit className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-xs font-mono text-blue-300 uppercase tracking-widest">About ChurnLab</span>
            </div>

            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight">
              Built for teams that{" "}
              <span className="bg-gradient-to-r from-blue-400 to-emerald-400 bg-clip-text text-transparent">
                can't afford to guess.
              </span>
            </h2>

            <p className="text-slate-400 text-lg leading-relaxed mb-6">
              Customer churn is expensive. Industry estimates put the cost of acquiring a new customer at
              5–25× that of retaining an existing one. ChurnLab makes proactive retention analytics
              accessible to every product and operations team.
            </p>

            <p className="text-slate-400 leading-relaxed">
              We combine Decision Trees, Gradient Boosting, Logistic Regression, and Random Forests —
              each trained on the Telco churn dataset — into a single interface that gives you
              ensemble-level confidence with individual model transparency.
            </p>

            {/* Accent line */}
            <div className="mt-8 h-px bg-gradient-to-r from-blue-500/40 to-transparent" />
            <p className="mt-4 text-sm text-slate-500 font-mono">
              Model inputs are z-score normalized · Predictions update in &lt;200ms
            </p>
          </div>

          {/* Right: Pillar cards */}
          <div className="space-y-4">
            {pillars.map((p) => (
              <div
                key={p.title}
                className="rounded-xl border border-slate-800 bg-slate-900/50 p-5 flex gap-4 hover:border-slate-700 transition-colors group"
              >
                <div className={`p-2.5 rounded-lg border h-fit shrink-0 ${p.color}`}>
                  {p.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-white mb-1 group-hover:text-blue-300 transition-colors">{p.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed">{p.body}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
