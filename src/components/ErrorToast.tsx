import React, { useEffect } from "react";
import { X, AlertTriangle } from "lucide-react";

interface ToastError {
  id: number;
  message: string;
  detail?: string;
}

interface Props {
  errors: ToastError[];
  onDismiss: (id: number) => void;
}

function ErrorToastItem({ error, onDismiss }: { error: ToastError; onDismiss: () => void }) {


  // Auto-dismiss after 8 seconds
  useEffect(() => {
    const timer = setTimeout(onDismiss, 8000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className="rounded-xl border border-red-500/30 bg-card shadow-lg w-full max-w-sm overflow-hidden animate-in slide-in-from-right-5 fade-in duration-200">
      <div className="flex items-start gap-3 p-4">
        <div className="p-1.5 rounded-lg bg-red-500/10 shrink-0">
          <AlertTriangle className="w-4 h-4 text-red-500" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground">Prediction Failed</p>
          <p className="text-xs text-muted-foreground mt-0.5">{error.message}</p>
          {error.detail && (
            <details className="mt-2">
              <summary className="text-xs text-muted-foreground cursor-pointer hover:text-foreground transition-colors select-none">
                Server details ▸
              </summary>
              <pre className="mt-1.5 text-xs bg-muted rounded-md p-2 overflow-auto max-h-28 font-mono whitespace-pre-wrap break-all">
                {error.detail}
              </pre>
            </details>
          )}
        </div>
        <button
          onClick={onDismiss}
          className="p-1 rounded-md hover:bg-muted transition-colors shrink-0 text-muted-foreground hover:text-foreground"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      {/* Countdown bar */}
      <div className="h-0.5 bg-red-500/20">
        <div className="h-full bg-red-500 animate-shrink-x" style={{ animationDuration: "8s" }} />
      </div>
    </div>
  );
}

const ErrorToastContainer: React.FC<Props> = ({ errors, onDismiss }) => {
  if (errors.length === 0) return null;
  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 items-end">
      {errors.map((err) => (
        <ErrorToastItem key={err.id} error={err} onDismiss={() => onDismiss(err.id)} />
      ))}
    </div>
  );
};

export type { ToastError };
export default ErrorToastContainer;
