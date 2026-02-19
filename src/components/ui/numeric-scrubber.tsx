import * as React from "react";
import { cn } from "@/lib/utils";

export interface NumericScrubberProps
  extends Omit<React.HTMLAttributes<HTMLInputElement>, "onChange"> {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  className?: string;
  /**
   * How many units change per pixel dragged.
   * e.g. 0.05 for binary 0-1 fields, 0.02 for z-score -3 to 3 fields.
   */
  scrubSensitivity?: number;
}

export const NumericScrubber = React.forwardRef<HTMLInputElement, NumericScrubberProps>(
  (
    {
      value,
      onChange,
      min = 0,
      max = 100,
      step = 1,
      className,
      scrubSensitivity = 0.05,
      ...rest
    },
    ref
  ) => {
    const decimals = React.useMemo(() => {
      if (!Number.isFinite(step)) return 0;
      const dec = step.toString().split(".")[1];
      return dec ? dec.length : 0;
    }, [step]);

    function clampAndQuantize(n: number): number {
      const quantized = Math.round(n / step) * step;
      const clamped = Math.max(min, Math.min(quantized, max));
      return parseFloat(clamped.toFixed(decimals));
    }

    // ── Display string: allows intermediate typing like "-" or "-1." ──────────
    const [rawText, setRawText] = React.useState<string>(
      () => value.toFixed(decimals)
    );
    const isTypingRef = React.useRef(false);

    // Sync display when external value changes (but not while the user is typing)
    React.useEffect(() => {
      if (!isTypingRef.current) {
        setRawText(value.toFixed(decimals));
      }
    }, [value, decimals]);

    // ── Drag ──────────────────────────────────────────────────────────────────
    const isDraggingRef = React.useRef(false);
    const initialXRef = React.useRef(0);
    const initialValueRef = React.useRef(value);

    function handlePointerDown(e: React.PointerEvent) {
      if (e.button !== 0) return;
      isDraggingRef.current = true;
      initialXRef.current = e.clientX;
      initialValueRef.current = value;
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      document.addEventListener("pointermove", handlePointerMove);
      document.addEventListener("pointerup", handlePointerUp);
    }

    function handlePointerMove(e: PointerEvent) {
      if (!isDraggingRef.current) return;
      const deltaX = e.clientX - initialXRef.current;
      // scrubSensitivity = units per pixel (not scaled by step)
      const newValue = clampAndQuantize(initialValueRef.current + deltaX * scrubSensitivity);
      setRawText(newValue.toFixed(decimals));
      onChange(newValue);
    }

    function handlePointerUp() {
      isDraggingRef.current = false;
      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerup", handlePointerUp);
    }

    // ── Keyboard / typing ─────────────────────────────────────────────────────
    function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
      const str = e.target.value;
      setRawText(str);
      isTypingRef.current = true;

      // Fire onChange only when the string is a complete, parseable number
      const parsed = parseFloat(str);
      if (isFinite(parsed) && !str.endsWith(".") && str !== "-") {
        onChange(clampAndQuantize(parsed));
      }
    }

    function handleBlur() {
      isTypingRef.current = false;
      const parsed = parseFloat(rawText);
      if (!isFinite(parsed)) {
        // Revert to the last committed value
        setRawText(value.toFixed(decimals));
      } else {
        const clamped = clampAndQuantize(parsed);
        setRawText(clamped.toFixed(decimals));
        onChange(clamped);
      }
    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
      if (e.key === "Enter") {
        (e.currentTarget as HTMLInputElement).blur();
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        onChange(clampAndQuantize(value + step));
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        onChange(clampAndQuantize(value - step));
      }
    }

    return (
      <div className={cn("relative group w-full")}>
        <input
          ref={ref}
          type="text"
          inputMode="decimal"
          className={cn(
            "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm",
            "ring-offset-background placeholder:text-muted-foreground",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            "disabled:cursor-not-allowed disabled:opacity-50",
            "pr-7 hover:cursor-ew-resize active:cursor-ew-resize select-none",
            className
          )}
          value={rawText}
          onChange={handleInputChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          onPointerDown={handlePointerDown}
          {...(rest as React.InputHTMLAttributes<HTMLInputElement>)}
        />
        <div
          className="absolute inset-y-0 right-0 flex items-center px-2 text-muted-foreground cursor-ew-resize select-none text-xs"
          onPointerDown={handlePointerDown}
        >
          ↔
        </div>
      </div>
    );
  }
);

NumericScrubber.displayName = "NumericScrubber";
