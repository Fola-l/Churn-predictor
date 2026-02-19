import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { MODEL_NAMES } from "@/types";
import type { ModelName, PredictResponse, BatchRow, AgreementLevel } from "@/types";
import { computeAgreement } from "./ResultsPanel";
import { ENDPOINTS } from "@/config/api";
import { Layers, Loader2, Play, RotateCcw } from "lucide-react";

// ─── Example batch payload (z-score normalized — matches sample_data.txt) ──────
const EXAMPLE_BATCH = JSON.stringify(
  [
    {
      gender: 1, SeniorCitizen: 0, Partner: 1, Dependents: 0,
      tenure: -1.277444584, PhoneService: 0, PaperlessBilling: 1,
      MonthlyCharges: -1.160322916, TotalCharges: -0.994241935,
      "MultipleLines_No phone service": 0, MultipleLines_Yes: 1,
      "InternetService_Fiber optic": 0, InternetService_No: 0,
      "OnlineSecurity_No internet service": 0, OnlineSecurity_Yes: 0,
      "OnlineBackup_No internet service": 0, OnlineBackup_Yes: 1,
      "DeviceProtection_No internet service": 0, DeviceProtection_Yes: 0,
      "TechSupport_No internet service": 0, TechSupport_Yes: 0,
      "StreamingTV_No internet service": 0, StreamingTV_Yes: 0,
      "StreamingMovies_No internet service": 0, StreamingMovies_Yes: 0,
      "Contract_One year": 0, "Contract_Two year": 0,
      "PaymentMethod_Credit card (automatic)": 0,
      "PaymentMethod_Electronic check": 1, "PaymentMethod_Mailed check": 0,
    },
    {
      gender: 0, SeniorCitizen: 1, Partner: 0, Dependents: 0,
      tenure: 0.066327419, PhoneService: 1, PaperlessBilling: 0,
      MonthlyCharges: -0.259628942, TotalCharges: -0.173244126,
      "MultipleLines_No phone service": 0, MultipleLines_Yes: 0,
      "InternetService_Fiber optic": 0, InternetService_No: 0,
      "OnlineSecurity_No internet service": 0, OnlineSecurity_Yes: 1,
      "OnlineBackup_No internet service": 0, OnlineBackup_Yes: 0,
      "DeviceProtection_No internet service": 0, DeviceProtection_Yes: 0,
      "TechSupport_No internet service": 0, TechSupport_Yes: 1,
      "StreamingTV_No internet service": 0, StreamingTV_Yes: 0,
      "StreamingMovies_No internet service": 0, StreamingMovies_Yes: 0,
      "Contract_One year": 0, "Contract_Two year": 1,
      "PaymentMethod_Credit card (automatic)": 0,
      "PaymentMethod_Electronic check": 0, "PaymentMethod_Mailed check": 1,
    },
  ],
  null,
  2
);

// ─── Agreement badge ───────────────────────────────────────────────────────────
function AgreementBadge({ level, pct }: { level: AgreementLevel; pct: number }) {
  if (level === "High") return <Badge variant="success">High {pct.toFixed(0)}%</Badge>;
  if (level === "Medium") return <Badge variant="warning">Med {pct.toFixed(0)}%</Badge>;
  return <Badge variant="danger">Low {pct.toFixed(0)}%</Badge>;
}

// ─── Results table ─────────────────────────────────────────────────────────────
function BatchResultsTable({ rows }: { rows: BatchRow[] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border">
      <table className="w-full text-sm">
        <thead className="bg-muted/50">
          <tr>
            <th className="px-3 py-2.5 text-left text-xs font-semibold text-muted-foreground">#</th>
            <th className="px-3 py-2.5 text-left text-xs font-semibold text-muted-foreground">
              Majority Verdict
            </th>
            <th className="px-3 py-2.5 text-center text-xs font-semibold text-muted-foreground">
              Agreement
            </th>
            {MODEL_NAMES.map((m) => (
              <th key={m} className="px-3 py-2.5 text-center text-xs font-semibold text-muted-foreground">
                {m}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.index} className="border-t border-border hover:bg-muted/20 transition-colors">
              <td className="px-3 py-2.5 text-muted-foreground font-mono text-xs">
                {row.index + 1}
              </td>
              <td className="px-3 py-2.5">
                <span
                  className={`font-semibold ${
                    row.agreement.majorityClass === 1 ? "text-red-500" : "text-emerald-500"
                  }`}
                >
                  {row.agreement.majorityLabel}
                </span>
              </td>
              <td className="px-3 py-2.5 text-center">
                <AgreementBadge level={row.agreement.level} pct={row.agreement.agreementPct} />
              </td>
              {MODEL_NAMES.map((m) => {
                const pred = row.modelPredictions[m];
                return (
                  <td key={m} className="px-3 py-2.5 text-center">
                    <span
                      className={`inline-flex items-center justify-center w-16 rounded-full text-xs font-medium py-0.5 ${
                        pred === 1
                          ? "bg-red-500/10 text-red-600"
                          : "bg-emerald-500/10 text-emerald-600"
                      }`}
                    >
                      {pred === 1 ? "Churn" : "No Churn"}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────
interface Props {
  onError: (msg: string, detail?: string) => void;
}

const BatchPlayground: React.FC<Props> = ({ onError }) => {
  const [json, setJson] = useState(EXAMPLE_BATCH);
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState<BatchRow[] | null>(null);
  const [jsonError, setJsonError] = useState<string | null>(null);

  const validateAndRun = async () => {
    setJsonError(null);
    setRows(null);

    // Parse JSON
    let parsed: unknown;
    try {
      parsed = JSON.parse(json.trim());
    } catch (e) {
      setJsonError(`Invalid JSON: ${(e as Error).message}`);
      return;
    }

    // Normalize to { data: [...] }
    let data: unknown[];
    if (Array.isArray(parsed)) {
      data = parsed;
    } else if (
      parsed !== null &&
      typeof parsed === "object" &&
      "data" in parsed &&
      Array.isArray((parsed as Record<string, unknown>).data)
    ) {
      data = (parsed as Record<string, unknown>).data as unknown[];
    } else {
      setJsonError('Expected a JSON array [...] or an object with a "data" array.');
      return;
    }

    if (data.length === 0) {
      setJsonError("The data array is empty.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(ENDPOINTS.predict, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data }),
      });

      if (!res.ok) {
        const errText = await res.text();
        onError(`Server error ${res.status}`, errText);
        return;
      }

      const payload = (await res.json()) as PredictResponse;

      const batchRows: BatchRow[] = data.map((_, idx) => {
        const modelPredictions = Object.fromEntries(
          MODEL_NAMES.map((m) => [m, (payload.predictions[m as ModelName]?.[idx] ?? 0) as 0 | 1])
        ) as Record<ModelName, 0 | 1>;

        return {
          index: idx,
          modelPredictions,
          agreement: computeAgreement(payload.predictions, idx),
        };
      });

      setRows(batchRows);
    } catch (e) {
      onError("Network error", (e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-primary/10">
            <Layers className="w-4 h-4 text-primary" />
          </div>
          <div>
            <CardTitle className="text-base">Batch Playground</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Paste a JSON array or object with a "data" key. Drag-to-edit supported.
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="pt-4 space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-muted-foreground">
              JSON Payload
            </label>
            <button
              className="text-xs text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => setJson(EXAMPLE_BATCH)}
            >
              Load example
            </button>
          </div>
          <Textarea
            value={json}
            onChange={(e) => setJson(e.target.value)}
            placeholder='[{"gender": 1, "tenure": 24, ...}]'
            className="font-mono text-xs min-h-[180px] resize-y"
          />
          {jsonError && (
            <p className="text-xs text-red-500 bg-red-500/10 rounded-md px-3 py-2">
              {jsonError}
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => { setJson(""); setRows(null); setJsonError(null); }}
            disabled={loading}
            className="gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear
          </Button>
          <Button
            size="sm"
            onClick={validateAndRun}
            disabled={loading || !json.trim()}
            className="gap-1.5 flex-1"
          >
            {loading ? (
              <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Running…</>
            ) : (
              <><Play className="w-3.5 h-3.5" /> Run Batch</>
            )}
          </Button>
        </div>

        {rows && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Results — {rows.length} record{rows.length !== 1 ? "s" : ""}
              </p>
              <div className="flex gap-2 text-xs text-muted-foreground">
                <span className="text-red-500 font-medium">
                  {rows.filter((r) => r.agreement.majorityClass === 1).length} Churn
                </span>
                <span>·</span>
                <span className="text-emerald-500 font-medium">
                  {rows.filter((r) => r.agreement.majorityClass === 0).length} Retained
                </span>
              </div>
            </div>
            <BatchResultsTable rows={rows} />
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default BatchPlayground;
