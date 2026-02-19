// ─── API Configuration ─────────────────────────────────────────────────────────
// Change via VITE_API_BASE_URL in .env, or edit directly below.
// Flask server runs on port 5001.
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "";

export const ENDPOINTS = {
  predict: `${API_BASE_URL}/predict`,
} as const;
