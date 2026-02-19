import { LogIn, SlidersHorizontal, Cpu, BarChart3 } from "lucide-react";

const steps = [
  {
    icon: <LogIn className="w-6 h-6" />,
    color: "from-blue-600 to-indigo-600",
    badge: "01",
    title: "Create your account",
    desc: "Sign up with email and password. Supabase handles authentication, JWT session management, and secure token refresh automatically.",
  },
  {
    icon: <SlidersHorizontal className="w-6 h-6" />,
    color: "from-violet-600 to-purple-600",
    badge: "02",
    title: "Configure a customer profile",
    desc: "Fill in 30 normalized features using the drag-to-scrub inputs. Realistic defaults are pre-loaded — you can run a prediction immediately.",
  },
  {
    icon: <Cpu className="w-6 h-6" />,
    color: "from-emerald-600 to-teal-600",
    badge: "03",
    title: "Fire the prediction",
    desc: "Hit Run Prediction. The app POSTs to your Flask /predict endpoint and all four models return results in a single response payload.",
  },
  {
    icon: <BarChart3 className="w-6 h-6" />,
    color: "from-amber-500 to-orange-500",
    badge: "04",
    title: "Interpret the results",
    desc: "See each model's verdict, the majority decision, and the agreement percentage. Use batch mode to score hundreds of customers at once.",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-24 bg-slate-950 border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 md:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 mb-4">
            <span className="text-xs font-mono text-violet-300 uppercase tracking-widest">How it works</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            From login to insight{" "}
            <span className="bg-gradient-to-r from-violet-400 to-blue-400 bg-clip-text text-transparent">
              in four steps.
            </span>
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto">No configuration required. Works with your existing Flask model server.</p>
        </div>

        {/* Timeline */}
        <div className="relative">
          {/* Connecting line */}
          <div className="hidden lg:block absolute top-12 left-[12.5%] right-[12.5%] h-px bg-gradient-to-r from-blue-600/40 via-violet-600/40 to-amber-500/40" />

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <div key={i} className="flex flex-col items-center text-center group">
                {/* Icon circle */}
                <div className={`relative w-24 h-24 rounded-2xl bg-gradient-to-br ${s.color} p-0.5 mb-6 group-hover:scale-105 transition-transform duration-300`}>
                  <div className="w-full h-full rounded-2xl bg-slate-950 flex items-center justify-center">
                    <div className={`bg-gradient-to-br ${s.color} bg-clip-text`}>
                      <div className={`bg-gradient-to-br ${s.color} rounded-xl p-3 text-white`}>
                        {s.icon}
                      </div>
                    </div>
                  </div>
                  {/* Badge */}
                  <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-slate-900 border border-slate-700 text-xs font-mono font-bold text-slate-300 flex items-center justify-center">
                    {s.badge}
                  </span>
                </div>

                <h3 className="font-semibold text-white mb-2">{s.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Code snippet teaser */}
        <div className="mt-16 rounded-xl border border-slate-800 bg-slate-900/50 p-6 font-mono text-sm">
          <div className="flex gap-1.5 mb-4">
            <div className="w-3 h-3 rounded-full bg-red-500/60" />
            <div className="w-3 h-3 rounded-full bg-amber-500/60" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/60" />
            <span className="ml-3 text-xs text-slate-600">POST /predict — example response</span>
          </div>
          <pre className="text-xs text-slate-300 overflow-auto leading-relaxed">
{`{
  "predictions": {
    "DecisionTree":       [0],   // No Churn
    "GradientBoosting":   [1],   // Churn ⚠
    "LogisticRegression": [0],   // No Churn
    "RandomForest":       [1]    // Churn ⚠
  }
}
// → Majority: Churn  |  Agreement: 50% → Medium`}
          </pre>
        </div>
      </div>
    </section>
  );
}
