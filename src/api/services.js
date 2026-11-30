/**
 * Cliente HTTP listo para el backend ServiFix (SRS v1.1).
 * Hoy la app usa el mock (`DemoProvider`). Cuando exista API:
 *   1. Define VITE_API_URL en .env
 *   2. Sustituye llamadas de useDemo() por estos métodos
 *
 * Contrato: cada método async; errores llegan como Error.message (texto SRS).
 */

import { apiRequest } from "./http";
import { getToken, setToken, clearToken } from "./session";

function authHeaders() {
  return { token: getToken() };
}

/** Auth · RF-01, RF-02, RF-03, RF-23 */
export const authApi = {
  register(form) {
    return apiRequest("/auth/register", { method: "POST", body: form }).then((data) => {
      if (data?.token) setToken(data.token);
      return data;
    });
  },
  login(email, password, panel = false) {
    return apiRequest("/auth/login", {
      method: "POST",
      body: { email, password, panel: !!panel },
    }).then((data) => {
      if (data?.token) setToken(data.token);
      return data;
    });
  },
  logout() {
    const token = getToken();
    clearToken();
    if (!token) return Promise.resolve(null);
    return apiRequest("/auth/logout", { method: "POST", token }).catch(() => null);
  },
  me() {
    return apiRequest("/auth/me", { ...authHeaders() });
  },
};

/** Técnicos y búsqueda · RF-04, RF-05, RF-21 */
export const techsApi = {
  list(params = {}) {
    const q = new URLSearchParams(params).toString();
    return apiRequest(`/techs${q ? `?${q}` : ""}`, { ...authHeaders() });
  },
  get(id) {
    return apiRequest(`/techs/${id}`, { ...authHeaders() });
  },
  search({ oficio, query, maxPrice, minRating } = {}) {
    return apiRequest("/techs/search", {
      method: "POST",
      body: { oficio, query, maxPrice, minRating },
      ...authHeaders(),
    });
  },
};

/** Citas / pedidos · RF-06, RF-09, RF-18, RF-19, RF-31, RF-32 */
export const ordersApi = {
  list(params = {}) {
    const q = new URLSearchParams(params).toString();
    return apiRequest(`/orders${q ? `?${q}` : ""}`, { ...authHeaders() });
  },
  get(id) {
    return apiRequest(`/orders/${id}`, { ...authHeaders() });
  },
  schedule(draft) {
    return apiRequest("/orders", { method: "POST", body: draft, ...authHeaders() });
  },
  cancel(id) {
    return apiRequest(`/orders/${id}/cancel`, { method: "POST", ...authHeaders() });
  },
  assignTech(orderId, techId) {
    return apiRequest(`/orders/${orderId}/assign`, {
      method: "POST",
      body: { techId },
      ...authHeaders(),
    });
  },
  accept(id) {
    return apiRequest(`/orders/${id}/accept`, { method: "POST", ...authHeaders() });
  },
  reject(id, reason = "") {
    return apiRequest(`/orders/${id}/reject`, {
      method: "POST",
      body: { reason },
      ...authHeaders(),
    });
  },
  advance(id) {
    return apiRequest(`/orders/${id}/advance`, { method: "POST", ...authHeaders() });
  },
};

/** Pagos Stripe pruebas · RF-08, RF-07 */
export const paymentsApi = {
  charge({ orderId, card, exp, cvc, parts }) {
    return apiRequest("/payments", {
      method: "POST",
      body: { orderId, card, exp, cvc, parts },
      ...authHeaders(),
    });
  },
  list() {
    return apiRequest("/payments", { ...authHeaders() });
  },
};

/** Reseñas · RF-11 */
export const reviewsApi = {
  create(orderId, stars, text) {
    return apiRequest("/reviews", {
      method: "POST",
      body: { orderId, stars, text },
      ...authHeaders(),
    });
  },
  list() {
    return apiRequest("/reviews", { ...authHeaders() });
  },
  update(id, text) {
    return apiRequest(`/reviews/${id}`, {
      method: "PATCH",
      body: { text },
      ...authHeaders(),
    });
  },
};

/** Solicitud de técnico · RF-12 a RF-16, RF-25, RF-26 */
export const applicationsApi = {
  submit(form) {
    return apiRequest("/applications", { method: "POST", body: form, ...authHeaders() });
  },
  list() {
    return apiRequest("/applications", { ...authHeaders() });
  },
  approve(id) {
    return apiRequest(`/applications/${id}/approve`, { method: "POST", ...authHeaders() });
  },
  reject(id, reason) {
    return apiRequest(`/applications/${id}/reject`, {
      method: "POST",
      body: { reason },
      ...authHeaders(),
    });
  },
};

/** Tienda / productos · RF-07, RF-30 */
export const productsApi = {
  list(category) {
    const q = category ? `?category=${encodeURIComponent(category)}` : "";
    return apiRequest(`/products${q}`, { ...authHeaders() });
  },
  publish(part) {
    return apiRequest("/products", { method: "POST", body: part, ...authHeaders() });
  },
  remove(id) {
    return apiRequest(`/products/${id}`, { method: "DELETE", ...authHeaders() });
  },
};

/** Catálogo admin · RF-21, RF-27 */
export const catalogApi = {
  list() {
    return apiRequest("/catalog", { ...authHeaders() });
  },
  add(item) {
    return apiRequest("/catalog", { method: "POST", body: item, ...authHeaders() });
  },
  updatePrice(id, price) {
    return apiRequest(`/catalog/${id}`, { method: "PATCH", body: { price }, ...authHeaders() });
  },
  remove(id) {
    return apiRequest(`/catalog/${id}`, { method: "DELETE", ...authHeaders() });
  },
  publishService(service) {
    return apiRequest("/catalog/services", { method: "POST", body: service, ...authHeaders() });
  },
  addCategory(name) {
    return apiRequest("/catalog/categories", { method: "POST", body: { name }, ...authHeaders() });
  },
};

/** Usuarios y panel · RF-24, RF-28, RF-29 */
export const adminApi = {
  dashboard() {
    return apiRequest("/admin/dashboard", { ...authHeaders() });
  },
  users() {
    return apiRequest("/admin/users", { ...authHeaders() });
  },
  saveUser(id, patch) {
    return apiRequest(`/admin/users/${id}`, { method: "PATCH", body: patch, ...authHeaders() });
  },
  deleteTech(id) {
    return apiRequest(`/admin/techs/${id}`, { method: "DELETE", ...authHeaders() });
  },
  log() {
    return apiRequest("/admin/log", { ...authHeaders() });
  },
  orders() {
    return apiRequest("/admin/orders", { ...authHeaders() });
  },
};

/** Snapshot completo (útil al hidratar el front desde el backend) */
export function fetchBootstrap() {
  return apiRequest("/bootstrap", { ...authHeaders() });
}

export const backend = {
  auth: authApi,
  techs: techsApi,
  orders: ordersApi,
  payments: paymentsApi,
  reviews: reviewsApi,
  applications: applicationsApi,
  products: productsApi,
  catalog: catalogApi,
  admin: adminApi,
  fetchBootstrap,
};
