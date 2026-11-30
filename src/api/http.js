import { apiBaseUrl } from "./config";

/**
 * Endpoint map (relative to VITE_API_URL):
 *   POST auth/register
 *   POST auth/login
 *   POST auth/logout
 *   GET  techs
 *   GET/POST orders
 *   POST payments
 *   POST reviews
 *   POST applications
 *   GET/POST admin/*
 */

export async function apiRequest(path, { method = "GET", body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${apiBaseUrl}${path}`, {
    method,
    headers,
    body: body != null ? JSON.stringify(body) : undefined,
  });

  if (!res.ok) {
    let message = res.statusText;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch {
      /* use statusText */
    }
    throw new Error(message);
  }

  if (res.status === 204) return null;
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}