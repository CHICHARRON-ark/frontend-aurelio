# API ServiFix

## Modo actual: solo frontend

Sin `VITE_API_URL`, la app corre en **mock**: `DemoProvider` (`src/demo.jsx`) guarda el estado en `localStorage`. No hace falta backend ni base de datos.

## Conectar un backend después

1. Copia `.env.example` → `.env` y pon:
   ```
   VITE_API_URL=http://localhost:3000/api
   ```
2. Implementa en el servidor las rutas de `services.js` (auth, orders, payments, admin…).
3. En cada pantalla, cambia `demo.login(...)` por `await authApi.login(...)` (y lo equivalente con `ordersApi`, `paymentsApi`, etc.).
4. El JWT se guarda con `setToken` automáticamente en login/register.

`useDemo().apiMode` indica `"mock"` o `"http"` para mostrar en UI o decidir qué cliente usar.
