import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { CustomerFeatures } from "@/types";
import {
  User, Loader2, Phone, Wifi,
  Tv, CreditCard, FileText, Clock,
} from "lucide-react";
import { cn } from "@/lib/utils";

// ─── Default values (z-score normalized — from sample_data.txt) ───────────────
export const DEFAULT_FEATURES: CustomerFeatures = {
  gender: 1,
  SeniorCitizen: 0,
  Partner: 1,
  Dependents: 0,
  tenure: -1.277444584,
  PhoneService: 0,
  PaperlessBilling: 1,
  MonthlyCharges: -1.160322916,
  TotalCharges: -0.994241935,
  "MultipleLines_No phone service": 0,
  MultipleLines_Yes: 1,
  "InternetService_Fiber optic": 0,
  InternetService_No: 0,
  "OnlineSecurity_No internet service": 0,
  OnlineSecurity_Yes: 0,
  "OnlineBackup_No internet service": 0,
  OnlineBackup_Yes: 1,
  "DeviceProtection_No internet service": 0,
  DeviceProtection_Yes: 0,
  "TechSupport_No internet service": 0,
  TechSupport_Yes: 0,
  "StreamingTV_No internet service": 0,
  StreamingTV_Yes: 0,
  "StreamingMovies_No internet service": 0,
  StreamingMovies_Yes: 0,
  "Contract_One year": 0,
  "Contract_Two year": 0,
  "PaymentMethod_Credit card (automatic)": 0,
  "PaymentMethod_Electronic check": 1,
  "PaymentMethod_Mailed check": 0,
};

// ─── One-hot decode / encode helpers ──────────────────────────────────────────
const getMultipleLines = (f: CustomerFeatures) =>
  f["MultipleLines_No phone service"] ? "no_service" : f.MultipleLines_Yes ? "yes" : "no";

const setMultipleLines = (v: string): Partial<CustomerFeatures> => ({
  "MultipleLines_No phone service": v === "no_service" ? 1 : 0,
  MultipleLines_Yes: v === "yes" ? 1 : 0,
});

const getInternet = (f: CustomerFeatures) =>
  f["InternetService_Fiber optic"] ? "fiber" : f.InternetService_No ? "none" : "dsl";

const setInternet = (v: string): Partial<CustomerFeatures> => ({
  "InternetService_Fiber optic": v === "fiber" ? 1 : 0,
  InternetService_No: v === "none" ? 1 : 0,
});

type AddonField = {
  noService: keyof CustomerFeatures;
  yes: keyof CustomerFeatures;
};
const getAddon = (f: CustomerFeatures, fields: AddonField) =>
  f[fields.noService] ? "no_service" : f[fields.yes] ? "yes" : "no";

const setAddon = (v: string, fields: AddonField): Partial<CustomerFeatures> => ({
  [fields.noService]: v === "no_service" ? 1 : 0,
  [fields.yes]: v === "yes" ? 1 : 0,
});

const getContract = (f: CustomerFeatures) =>
  f["Contract_One year"] ? "one_year" : f["Contract_Two year"] ? "two_year" : "monthly";

const setContract = (v: string): Partial<CustomerFeatures> => ({
  "Contract_One year": v === "one_year" ? 1 : 0,
  "Contract_Two year": v === "two_year" ? 1 : 0,
});

const getPayment = (f: CustomerFeatures) =>
  f["PaymentMethod_Credit card (automatic)"]
    ? "credit"
    : f["PaymentMethod_Electronic check"]
    ? "echeck"
    : f["PaymentMethod_Mailed check"]
    ? "mail"
    : "bank";

const setPayment = (v: string): Partial<CustomerFeatures> => ({
  "PaymentMethod_Credit card (automatic)": v === "credit" ? 1 : 0,
  "PaymentMethod_Electronic check": v === "echeck" ? 1 : 0,
  "PaymentMethod_Mailed check": v === "mail" ? 1 : 0,
});

// ─── Primitive UI blocks ───────────────────────────────────────────────────────
function YesNo({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-0.5 bg-muted/60 rounded-lg p-0.5 shrink-0">
      {([0, 1] as const).map((v) => (
        <button
          key={v}
          type="button"
          onClick={() => onChange(v)}
          className={cn(
            "px-3 py-1 rounded-md text-xs font-semibold transition-all duration-150 min-w-[44px]",
            value === v
              ? v === 1
                ? "bg-emerald-500 text-white shadow"
                : "bg-slate-600 text-white shadow"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {v === 1 ? "Yes" : "No"}
        </button>
      ))}
    </div>
  );
}

function Pills({
  options,
  selected,
  onChange,
}: {
  options: { label: string; value: string }[];
  selected: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={cn(
            "px-3 py-1 rounded-full text-xs font-medium border transition-all duration-150",
            selected === o.value
              ? "bg-primary text-primary-foreground border-primary shadow-sm"
              : "bg-background border-border text-muted-foreground hover:text-foreground hover:border-muted-foreground"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// Z-score visual bar + scrubber
function ZField({
  label,
  hint,
  value,
  onChange,
}: {
  label: string;
  hint: string;
  value: number;
  onChange: (v: number) => void;
}) {
  const desc =
    value < -0.67 ? "Low" : value > 0.67 ? "High" : "Average";
  const descColor =
    value < -0.67 ? "text-blue-500" : value > 0.67 ? "text-amber-500" : "text-emerald-500";

  return (
    <div className="py-2.5 space-y-2 border-b border-border/40 last:border-b-0">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-foreground">{label}</p>
          <p className="text-xs text-muted-foreground">{hint}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-xs font-bold ${descColor}`}>{desc}</span>
          <input
            type="number"
            value={value}
            onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
            min={-3}
            max={3}
            step={0.001}
            className="w-20 h-7 rounded-md border border-input bg-background px-2 text-xs text-right focus:outline-none focus:ring-1 focus:ring-ring"
          />
        </div>
      </div>
    </div>
  );
}

// A yes/no row with label
function FieldRow({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 border-b border-border/40 last:border-b-0">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-foreground leading-tight">{label}</p>
        {hint && <p className="text-xs text-muted-foreground mt-0.5">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

// A multi-option question (full-width)
function ChoiceRow({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="py-2.5 border-b border-border/40 last:border-b-0 space-y-2">
      <div>
        <p className="text-sm font-medium text-foreground leading-tight">{label}</p>
        {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

// Section wrapper
function Section({
  icon,
  title,
  color = "bg-primary/10 text-primary",
  children,
}: {
  icon: React.ReactNode;
  title: string;
  color?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center gap-2 px-1 mb-2">
        <div className={cn("p-1.5 rounded-md", color)}>{icon}</div>
        <p className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">{title}</p>
      </div>
      <div className="rounded-xl border border-border bg-card px-4 py-0.5 shadow-sm">
        {children}
      </div>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────
interface Props {
  features: CustomerFeatures;
  onChange: (updated: CustomerFeatures) => void;
  onSubmit: () => void;
  loading: boolean;
}

const CustomerProfileForm: React.FC<Props> = ({ features, onChange, onSubmit, loading }) => {
  const set = (patch: Partial<CustomerFeatures>) => onChange({ ...features, ...patch });

  const addonFields: Record<string, AddonField> = {
    security:   { noService: "OnlineSecurity_No internet service", yes: "OnlineSecurity_Yes" },
    backup:     { noService: "OnlineBackup_No internet service",   yes: "OnlineBackup_Yes" },
    device:     { noService: "DeviceProtection_No internet service", yes: "DeviceProtection_Yes" },
    techsupport:{ noService: "TechSupport_No internet service",    yes: "TechSupport_Yes" },
    tv:         { noService: "StreamingTV_No internet service",    yes: "StreamingTV_Yes" },
    movies:     { noService: "StreamingMovies_No internet service", yes: "StreamingMovies_Yes" },
  };

  const serviceOpts = [
    { label: "No internet", value: "no_service" },
    { label: "No", value: "no" },
    { label: "Yes", value: "yes" },
  ];

  return (
    <Card className="h-full flex flex-col">
      {/* ── Header ── */}
      <CardHeader className="pb-3 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-primary/10">
            <User className="w-4 h-4 text-primary" />
          </div>
          <div>
            <CardTitle className="text-base">Customer Profile</CardTitle>
            <p className="text-xs text-muted-foreground mt-0.5">
              Answer each question — values are sent directly to the model
            </p>
          </div>
        </div>
      </CardHeader>

      {/* ── Scrollable form body ── */}
      <CardContent className="flex-1 overflow-y-auto pt-5 pb-2 space-y-5">

        {/* ── 1. Who is this customer? ── */}
        <Section icon={<User className="w-3.5 h-3.5" />} title="About the customer" color="bg-blue-500/10 text-blue-500">
          <ChoiceRow label="Gender" hint="Customer's reported gender">
            <Pills
              options={[{ label: "Female", value: "0" }, { label: "Male", value: "1" }]}
              selected={String(features.gender)}
              onChange={(v) => set({ gender: Number(v) })}
            />
          </ChoiceRow>
          <FieldRow label="Senior citizen?" hint="Is the customer 65 or older?">
            <YesNo value={features.SeniorCitizen} onChange={(v) => set({ SeniorCitizen: v })} />
          </FieldRow>
          <FieldRow label="Has a partner?" hint="Married or in a domestic partnership">
            <YesNo value={features.Partner} onChange={(v) => set({ Partner: v })} />
          </FieldRow>
          <FieldRow label="Has dependents?" hint="Children or other dependents in household">
            <YesNo value={features.Dependents} onChange={(v) => set({ Dependents: v })} />
          </FieldRow>
        </Section>

        {/* ── 2. Account duration & charges ── */}
        <Section icon={<Clock className="w-3.5 h-3.5" />} title="Account & Billing" color="bg-violet-500/10 text-violet-500">
          <ZField
            label="Tenure"
            hint="How long they've been a customer (scaled)"
            value={features.tenure}
            onChange={(v) => set({ tenure: v })}
          />
          <ZField
            label="Monthly charges"
            hint="Amount billed each month (scaled)"
            value={features.MonthlyCharges}
            onChange={(v) => set({ MonthlyCharges: v })}
          />
          <ZField
            label="Total charges"
            hint="Cumulative charges to date (scaled)"
            value={features.TotalCharges}
            onChange={(v) => set({ TotalCharges: v })}
          />
          <FieldRow label="Paperless billing?" hint="Customer receives bills digitally">
            <YesNo value={features.PaperlessBilling} onChange={(v) => set({ PaperlessBilling: v })} />
          </FieldRow>
        </Section>

        {/* ── 3. Phone service ── */}
        <Section icon={<Phone className="w-3.5 h-3.5" />} title="Phone Service" color="bg-emerald-500/10 text-emerald-500">
          <FieldRow label="Has phone service?" hint="Active phone line with the provider">
            <YesNo value={features.PhoneService} onChange={(v) => set({ PhoneService: v })} />
          </FieldRow>
          <ChoiceRow label="Multiple lines?" hint="More than one phone line on the account">
            <Pills
              options={[
                { label: "No phone service", value: "no_service" },
                { label: "Single line", value: "no" },
                { label: "Multiple lines", value: "yes" },
              ]}
              selected={getMultipleLines(features)}
              onChange={(v) => set(setMultipleLines(v))}
            />
          </ChoiceRow>
        </Section>

        {/* ── 4. Internet service ── */}
        <Section icon={<Wifi className="w-3.5 h-3.5" />} title="Internet Service" color="bg-amber-500/10 text-amber-500">
          <ChoiceRow label="Internet connection type?" hint="Type of internet service subscribed to">
            <Pills
              options={[
                { label: "No internet", value: "none" },
                { label: "DSL", value: "dsl" },
                { label: "Fiber optic", value: "fiber" },
              ]}
              selected={getInternet(features)}
              onChange={(v) => set(setInternet(v))}
            />
          </ChoiceRow>
          <ChoiceRow label="Online security add-on?" hint="Protected browsing & threat detection">
            <Pills options={serviceOpts}
              selected={getAddon(features, addonFields.security)}
              onChange={(v) => set(setAddon(v, addonFields.security))} />
          </ChoiceRow>
          <ChoiceRow label="Online backup?" hint="Cloud backup service included">
            <Pills options={serviceOpts}
              selected={getAddon(features, addonFields.backup)}
              onChange={(v) => set(setAddon(v, addonFields.backup))} />
          </ChoiceRow>
          <ChoiceRow label="Device protection?" hint="Insurance for customer devices">
            <Pills options={serviceOpts}
              selected={getAddon(features, addonFields.device)}
              onChange={(v) => set(setAddon(v, addonFields.device))} />
          </ChoiceRow>
          <ChoiceRow label="Tech support?" hint="Priority technical support access">
            <Pills options={serviceOpts}
              selected={getAddon(features, addonFields.techsupport)}
              onChange={(v) => set(setAddon(v, addonFields.techsupport))} />
          </ChoiceRow>
        </Section>

        {/* ── 5. Streaming ── */}
        <Section icon={<Tv className="w-3.5 h-3.5" />} title="Streaming" color="bg-rose-500/10 text-rose-500">
          <ChoiceRow label="Streaming TV?" hint="TV streaming service through the provider">
            <Pills options={serviceOpts}
              selected={getAddon(features, addonFields.tv)}
              onChange={(v) => set(setAddon(v, addonFields.tv))} />
          </ChoiceRow>
          <ChoiceRow label="Streaming movies?" hint="Movie streaming service through the provider">
            <Pills options={serviceOpts}
              selected={getAddon(features, addonFields.movies)}
              onChange={(v) => set(setAddon(v, addonFields.movies))} />
          </ChoiceRow>
        </Section>

        {/* ── 6. Contract & Payment ── */}
        <Section icon={<CreditCard className="w-3.5 h-3.5" />} title="Contract & Payment" color="bg-cyan-500/10 text-cyan-500">
          <ChoiceRow label="Contract type?" hint="Length of the service commitment">
            <Pills
              options={[
                { label: "Month-to-month", value: "monthly" },
                { label: "One year", value: "one_year" },
                { label: "Two years", value: "two_year" },
              ]}
              selected={getContract(features)}
              onChange={(v) => set(setContract(v))}
            />
          </ChoiceRow>
          <ChoiceRow label="Payment method?" hint="How the customer pays their bill">
            <Pills
              options={[
                { label: "Bank transfer", value: "bank" },
                { label: "Credit card (auto)", value: "credit" },
                { label: "Electronic check", value: "echeck" },
                { label: "Mailed check", value: "mail" },
              ]}
              selected={getPayment(features)}
              onChange={(v) => set(setPayment(v))}
            />
          </ChoiceRow>
        </Section>

        {/* JSON preview (collapsed) */}
        <details className="group rounded-xl border border-border">
          <summary className="px-4 py-2.5 cursor-pointer text-xs text-muted-foreground hover:text-foreground select-none flex items-center gap-2">
            <FileText className="w-3.5 h-3.5" />
            Preview raw payload ▸
          </summary>
          <pre className="px-4 pb-3 text-[10px] font-mono text-muted-foreground overflow-auto max-h-40 leading-relaxed">
            {JSON.stringify(features, null, 2)}
          </pre>
        </details>

      </CardContent>

      {/* ── Footer actions ── */}
      <div className="p-4 border-t border-border flex gap-2 shrink-0">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onChange({ ...DEFAULT_FEATURES })}
          disabled={loading}
          className="flex-1"
        >
          Reset defaults
        </Button>
        <Button
          size="sm"
          onClick={onSubmit}
          disabled={loading}
          className="flex-1 gap-2 bg-primary hover:bg-primary/90"
        >
          {loading ? (
            <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Predicting…</>
          ) : (
            "Run Prediction →"
          )}
        </Button>
      </div>
    </Card>
  );
};

export default CustomerProfileForm;
