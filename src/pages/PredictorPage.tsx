import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { BrainCircuit, LogOut, Home } from "lucide-react";
import CustomerProfileForm, { DEFAULT_FEATURES } from "@/components/CustomerProfileForm";
import ResultsPanel from "@/components/ResultsPanel";
import BatchPlayground from "@/components/BatchPlayground";
import ErrorToastContainer from "@/components/ErrorToast";
import type { ToastError } from "@/components/ErrorToast";
import type { CustomerFeatures, PredictResponse } from "@/types";
import { ENDPOINTS } from "@/config/api";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";

let toastId = 0;

export function PredictorPage() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const [features, setFeatures] = useState<CustomerFeatures>({ ...DEFAULT_FEATURES });
  const [result, setResult] = useState<PredictResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<ToastError[]>([]);

  const pushError = useCallback((message: string, detail?: string) => {
    const id = ++toastId;
    setErrors((prev) => [...prev, { id, message, detail }]);
  }, []);

  const dismissError = useCallback((id: number) => {
    setErrors((prev) => prev.filter((e) => e.id !== id));
  }, []);

  const handlePredict = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch(ENDPOINTS.predict, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ data: [features] }),
      });
      if (!res.ok) {
        const errText = await res.text();
        pushError(`Server responded with ${res.status}`, errText);
        return;
      }
      const payload = (await res.json()) as PredictResponse;
      setResult(payload);
    } catch (e) {
      pushError(
        "Could not reach the prediction API.",
        `${(e as Error).message}\n\nMake sure your Flask server is running at:\n${ENDPOINTS.predict}`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ── Top bar ──────────────────────────────────────────────────────── */}
      <div className="border-b border-border bg-card/80 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-[1400px] mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-1.5 rounded-lg bg-primary/10">
              <BrainCircuit className="w-4 h-4 text-primary" />
            </div>
            <div>
              <span className="font-semibold text-sm text-foreground font-mono">Churn Prediction Lab</span>
              <span className="hidden sm:inline text-xs text-muted-foreground ml-2">
                — 4-model ensemble
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden sm:block text-xs text-muted-foreground truncate max-w-[200px]">
              {user?.email}
            </span>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => navigate("/")}
              className="gap-1.5 text-muted-foreground hover:text-foreground"
            >
              <Home className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Home</span>
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleSignOut}
              className="gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </Button>
          </div>
        </div>
      </div>

      {/* ── Main dashboard grid ──────────────────────────────────────────── */}
      <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1400px] mx-auto w-full">
        <div
          className="grid grid-cols-1 lg:grid-cols-2 gap-4 md:gap-6 mb-6"
          style={{ minHeight: "calc(100vh - 200px)" }}
        >
          <div className="flex flex-col" style={{ maxHeight: "calc(100vh - 220px)" }}>
            <CustomerProfileForm
              features={features}
              onChange={setFeatures}
              onSubmit={handlePredict}
              loading={loading}
            />
          </div>
          <div className="flex flex-col" style={{ maxHeight: "calc(100vh - 220px)" }}>
            <ResultsPanel result={result} />
          </div>
        </div>

        <BatchPlayground onError={pushError} />

        <footer className="mt-8 text-center text-xs text-muted-foreground pb-4">
          ChurnLab &mdash; 4-model ensemble &middot;{" "}
          <code className="font-mono text-xs bg-muted px-1 rounded">{ENDPOINTS.predict}</code>
        </footer>
      </main>

      <ErrorToastContainer errors={errors} onDismiss={dismissError} />
    </div>
  );
}
