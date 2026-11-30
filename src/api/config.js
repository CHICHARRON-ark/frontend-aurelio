const url = (import.meta.env.VITE_API_URL || "").trim();

export const mode = url ? "http" : "mock";
export const apiBaseUrl = url;