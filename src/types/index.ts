// ─── Customer feature fields ───────────────────────────────────────────────────
export interface CustomerFeatures {
  gender: number;
  SeniorCitizen: number;
  Partner: number;
  Dependents: number;
  tenure: number;
  PhoneService: number;
  PaperlessBilling: number;
  MonthlyCharges: number;
  TotalCharges: number;
  "MultipleLines_No phone service": number;
  MultipleLines_Yes: number;
  "InternetService_Fiber optic": number;
  InternetService_No: number;
  "OnlineSecurity_No internet service": number;
  OnlineSecurity_Yes: number;
  "OnlineBackup_No internet service": number;
  OnlineBackup_Yes: number;
  "DeviceProtection_No internet service": number;
  DeviceProtection_Yes: number;
  "TechSupport_No internet service": number;
  TechSupport_Yes: number;
  "StreamingTV_No internet service": number;
  StreamingTV_Yes: number;
  "StreamingMovies_No internet service": number;
  StreamingMovies_Yes: number;
  "Contract_One year": number;
  "Contract_Two year": number;
  "PaymentMethod_Credit card (automatic)": number;
  "PaymentMethod_Electronic check": number;
  "PaymentMethod_Mailed check": number;
}

// ─── Model names ───────────────────────────────────────────────────────────────
export type ModelName =
  | "DecisionTree"
  | "GradientBoosting"
  | "LogisticRegression"
  | "RandomForest";

export const MODEL_NAMES: ModelName[] = [
  "DecisionTree",
  "GradientBoosting",
  "LogisticRegression",
  "RandomForest",
];

// ─── API request / response ────────────────────────────────────────────────────
export interface SinglePredictRequest {
  data: CustomerFeatures;
}

export interface BatchPredictRequest {
  data: CustomerFeatures[];
}

export interface PredictResponse {
  predictions: Record<ModelName, number[]>;
}

// ─── Derived UI types ──────────────────────────────────────────────────────────
export type AgreementLevel = "High" | "Medium" | "Low";

export interface AgreementResult {
  majorityClass: 0 | 1;
  majorityLabel: "Churn" | "No Churn";
  agreementPct: number;
  level: AgreementLevel;
}

export interface BatchRow {
  index: number;
  modelPredictions: Record<ModelName, 0 | 1>;
  agreement: AgreementResult;
}
