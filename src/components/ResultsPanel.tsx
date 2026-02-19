import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MODEL_NAMES } from "@/types";
import type {
  ModelName,
  PredictResponse,
  AgreementResult,
  AgreementLevel,
} from "@/types";
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  CircleDot,
  ShieldCheck,
} from "lucide-react";

// ─── Agreement computation ─────────────────────────────────────────────────────
export function computeAgreement(predictions: PredictResponse["predictions"], idx = 0): AgreementResult {
  const values = MODEL_NAMES.map((m) => predictions[m]?.[idx] ?? 0) as (0 | 1)[];
  const churnCount = values.filter((v) => v === 1).length;
  const noChurnCount = values.length - churnCount;
  const majorityClass = churnCount >= noChurnCount ? 1 : 0;
  const majorityCount = Math.max(churnCount, noChurnCount);
  const agreementPct = (majorityCount / values.length) * 100;
  const level: AgreementLevel =
    agreementPct >= 75 ? "High" : agreementPct >= 50 ? "Medium" : "Low";

  return {
    majorityClass: majorityClass as 0 | 1,
    majorityLabel: majorityClass === 1 ? "Churn" : "No Churn",
    agreementPct,
    level,
  };
}

// ─── Sub-components ────────────────────────────────────────────────────────────
const MODEL_ICONS: Record<ModelName, React.ReactNode> = {
  DecisionTree: <CircleDot className="w-4 h-4" />,
  GradientBoosting: <TrendingUp className="w-4 h-4" />,
  LogisticRegression: <BarChart3 className="w-4 h-4" />,
  RandomForest: <ShieldCheck className="w-4 h-4" />,
};

const MODEL_COLORS: Record<ModelName, string> = {
  DecisionTree: "from-violet-500/10 to-violet-500/5 border-violet-500/20",
  GradientBoosting: "from-blue-500/10 to-blue-500/5 border-blue-500/20",
  LogisticRegression: "from-amber-500/10 to-amber-500/5 border-amber-500/20",
  RandomForest: "from-emerald-500/10 to-emerald-500/5 border-emerald-500/20",
};

const MODEL_ICON_COLORS: Record<ModelName, string> = {
  DecisionTree: "text-violet-500 bg-violet-500/10",
  GradientBoosting: "text-blue-500 bg-blue-500/10",
  LogisticRegression: "text-amber-500 bg-amber-500/10",
  RandomForest: "text-emerald-500 bg-emerald-500/10",
};

function ModelCard({ model, prediction }: { model: ModelName; prediction: 0 | 1 }) {
  const isChurn = prediction === 1;
  return (
    <div
      className={`rounded-xl border bg-gradient-to-br p-4 flex flex-col gap-3 ${MODEL_COLORS[model]}`}
    >
      <div className="flex items-center justify-between">
        <div className={`p-1.5 rounded-lg ${MODEL_ICON_COLORS[model]}`}>
          {MODEL_ICONS[model]}
        </div>
        <Badge variant={isChurn ? "churn" : "nochurn"}>
          {isChurn ? "Churn" : "No Churn"}
        </Badge>
      </div>
      <div>
        <p className="text-xs font-medium text-muted-foreground">{model}</p>
        <p className={`text-lg font-bold mt-0.5 ${isChurn ? "text-red-500" : "text-emerald-500"}`}>
          {isChurn ? (
            <span className="flex items-center gap-1">
              <TrendingDown className="w-4 h-4" /> At Risk
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <TrendingUp className="w-4 h-4" /> Retained
            </span>
          )}
        </p>
      </div>
    </div>
  );
}

function AgreementBadge({ level }: { level: AgreementLevel }) {
  if (level === "High") return <Badge variant="success">High Agreement ≥75%</Badge>;
  if (level === "Medium") return <Badge variant="warning">Medium Agreement 50–74%</Badge>;
  return <Badge variant="danger">Low Agreement &lt;50%</Badge>;
}

// ─── Empty state ───────────────────────────────────────────────────────────────
function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-64 gap-3 text-center">
      <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center">
        <BarChart3 className="w-6 h-6 text-muted-foreground" />
      </div>
      <div>
        <p className="font-medium text-sm">No predictions yet</p>
        <p className="text-xs text-muted-foreground mt-1">
          Fill in the customer profile and click "Run Prediction"
        </p>
      </div>
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────
interface Props {
  result: PredictResponse | null;
}

const ResultsPanel: React.FC<Props> = ({ result }) => {
  const agreement = result ? computeAgreement(result.predictions) : null;

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3 border-b border-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/10">
              <BarChart3 className="w-4 h-4 text-primary" />
            </div>
            <div>
              <CardTitle className="text-base">Model Predictions</CardTitle>
              <p className="text-xs text-muted-foreground mt-0.5">4-model ensemble comparison</p>
            </div>
          </div>
          {agreement && <AgreementBadge level={agreement.level} />}
        </div>
      </CardHeader>

      <CardContent className="flex-1 pt-4 overflow-y-auto">
        {!result ? (
          <EmptyState />
        ) : (
          <div className="space-y-4">
            {/* Majority verdict */}
            <div className="rounded-xl border border-border bg-muted/30 p-4">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Majority Verdict
              </p>
              <div className="flex items-center gap-3">
                <span
                  className={`text-2xl font-bold ${
                    agreement!.majorityClass === 1 ? "text-red-500" : "text-emerald-500"
                  }`}
                >
                  {agreement!.majorityLabel}
                </span>
                <div className="flex-1">
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        agreement!.majorityClass === 1 ? "bg-red-500" : "bg-emerald-500"
                      }`}
                      style={{ width: `${agreement!.agreementPct}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {agreement!.agreementPct.toFixed(0)}% model agreement
                  </p>
                </div>
              </div>
            </div>

            {/* Individual model cards */}
            <div className="grid grid-cols-2 gap-3">
              {MODEL_NAMES.map((model) => (
                <ModelCard
                  key={model}
                  model={model}
                  prediction={(result.predictions[model]?.[0] ?? 0) as 0 | 1}
                />
              ))}
            </div>

            {/* Raw data */}
            <details className="group">
              <summary className="cursor-pointer text-xs text-muted-foreground hover:text-foreground transition-colors select-none">
                Raw API response ▸
              </summary>
              <pre className="mt-2 text-xs bg-muted rounded-lg p-3 overflow-auto max-h-40 font-mono">
                {JSON.stringify(result, null, 2)}
              </pre>
            </details>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ResultsPanel;
