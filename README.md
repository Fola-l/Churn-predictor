# Churn Prediction Lab

A dashboard-style web app that sends customer data to your ML API and displays multi-model churn predictions in real time.

## Stack

- **React 19 + Vite 7** — fast dev server, instant HMR
- **TypeScript** — full type safety
- **Tailwind CSS v4** — utility-first styling
- **shadcn-style components** — Card, Button, Badge, Input, Textarea, NumericScrubber
- **lucide-react** — icons

---

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start dev server (defaults to http://localhost:5173)
npm run dev
```

> By default the app calls `http://localhost:8000/predict`.
> To change the API URL, either set `VITE_API_BASE_URL` in a `.env` file or edit `src/config/api.ts`.

```env
# .env (optional)
VITE_API_BASE_URL=http://localhost:8000
```

---

## Production Build

```bash
npm run build        # outputs to dist/
npm run preview      # preview the production bundle locally
```

---

## API Contract

### Single prediction — POST /predict

```json
{
  "data": {
    "gender": 1,
    "SeniorCitizen": 0,
    "tenure": 24,
    "MonthlyCharges": 65.5,
    "..."
  }
}
```

### Batch prediction — POST /predict

```json
{
  "data": [
    { "gender": 1, "tenure": 24, "..." },
    { "gender": 0, "tenure": 3,  "..." }
  ]
}
```

### Response (both modes)

```json
{
  "predictions": {
    "DecisionTree":       [0],
    "GradientBoosting":   [1],
    "LogisticRegression": [0],
    "RandomForest":       [1]
  }
}
```

`1` = **Churn**, `0` = **No Churn**

---

## Example curl test

```bash
curl -s -X POST http://localhost:8000/predict \
  -H "Content-Type: application/json" \
  -d '{
    "data": {
      "gender": 1, "SeniorCitizen": 0, "Partner": 1, "Dependents": 0,
      "tenure": 24, "PhoneService": 1, "PaperlessBilling": 1,
      "MonthlyCharges": 65.5, "TotalCharges": 1572,
      "MultipleLines_No phone service": 0, "MultipleLines_Yes": 1,
      "InternetService_Fiber optic": 1, "InternetService_No": 0,
      "OnlineSecurity_No internet service": 0, "OnlineSecurity_Yes": 0,
      "OnlineBackup_No internet service": 0, "OnlineBackup_Yes": 0,
      "DeviceProtection_No internet service": 0, "DeviceProtection_Yes": 1,
      "TechSupport_No internet service": 0, "TechSupport_Yes": 0,
      "StreamingTV_No internet service": 0, "StreamingTV_Yes": 1,
      "StreamingMovies_No internet service": 0, "StreamingMovies_Yes": 1,
      "Contract_One year": 0, "Contract_Two year": 0,
      "PaymentMethod_Credit card (automatic)": 0,
      "PaymentMethod_Electronic check": 1, "PaymentMethod_Mailed check": 0
    }
  }'
```

The form loads with these exact values pre-filled, so you can click **Run Prediction** immediately.

---

## Project Layout

```
src/
├── config/api.ts                     # API_BASE_URL — change here or via .env
├── types/index.ts                    # CustomerFeatures, PredictResponse, ModelName, …
├── lib/utils.ts                      # cn() helper
├── components/
│   ├── ui/                           # shadcn-style primitives
│   │   ├── badge.tsx
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── input.tsx
│   │   ├── textarea.tsx
│   │   ├── numeric-scrubber.tsx      # drag-to-scrub numeric input
│   │   └── modern-animated-hero-section.tsx
│   ├── CustomerProfileForm.tsx       # Left panel — feature inputs
│   ├── ResultsPanel.tsx              # Right panel — model cards + agreement score
│   ├── BatchPlayground.tsx           # Bottom — paste JSON, run batch, view table
│   └── ErrorToast.tsx                # Bottom-right toast with collapsible detail
└── App.tsx
```

---

## UI Features

| Feature | Detail |
|---|---|
| NumericScrubber inputs | Drag left/right or type to adjust any field |
| 4 model cards | DecisionTree, GradientBoosting, LogisticRegression, RandomForest |
| Agreement score | % of models predicting the majority class |
| Majority verdict badge | High ≥75% · Medium 50–74% · Low <50% |
| Loading spinner | Shown while fetch is in-flight |
| Error toasts | Auto-dismiss after 8 s; collapsible raw server error |
| Batch playground | Accepts `[...]` or `{"data":[...]}`, renders per-row verdict table |
| Animated hero header | Binary rain + scrambled subtitle |
