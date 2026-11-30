/**
 * Capa de backend ServiFix.
 *
 * Por defecto `mode === "mock"`: la UI usa DemoProvider (localStorage).
 * Con `VITE_API_URL` definida: `mode === "http"` y puedes usar `backend.*`.
 */

export { mode, apiBaseUrl } from "./config";
export { apiRequest } from "./http";
export { getToken, setToken, clearToken } from "./session";
export {
  backend,
  authApi,
  techsApi,
  ordersApi,
  paymentsApi,
  reviewsApi,
  applicationsApi,
  productsApi,
  catalogApi,
  adminApi,
  fetchBootstrap,
} from "./services";
