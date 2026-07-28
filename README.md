# CobroZolug — Frontend

SPA de cobranzas. Arquitectura completa en [`CLAUDE.md`](./CLAUDE.md) (fuente de verdad).

## Stack

| Pieza | Version |
|---|---|
| React | 19 |
| React Router | 7 (paquete `react-router`, **no** `react-router-dom`) |
| Vite | 7 |
| TanStack Query | 5 |
| Zustand | 5 |
| Axios | 1 |
| Zod | 3 |
| react-hook-form + @hookform/resolvers | 7 / 3 |
| **Tailwind CSS** | **v4** (plugin `@tailwindcss/vite`, sin `tailwind.config.js`) |
| Shadcn UI | new-york, base neutral, variables CSS (`components.json`) |
| sonner | toasts |

Gestor de paquetes: **npm**.

## Requisitos

- Node 20+ (probado con Node 22).
- Backend NestJS en `http://localhost:8000` (opcional para levantar el front).

## Arranque

```bash
npm install
cp .env.example .env   # VITE_API_URL=/api/v1
npm run dev            # http://localhost:5173
```

En desarrollo, `vite.config.ts` proxya `/api` -> `http://localhost:8000`, de modo
que el front y la API comparten origen y la cookie httpOnly `zolug-auth`
(`SameSite=Lax`) funciona sin relajarla.

## Scripts

| Script | Que hace |
|---|---|
| `npm run dev` | Servidor de desarrollo Vite |
| `npm run build` | `tsc -b` + `vite build` (bundle de produccion) |
| `npm run preview` | Sirve el build |
| `npm run lint` | Type-check con `tsc --noEmit` |

## Variables de entorno

Todo lo que empieza por `VITE_` se incrusta en el bundle y es **publico**. Nunca
poner secretos. Se leen y validan (Zod) solo en `src/core/config/env.ts`.

| Variable | Ejemplo | Descripcion |
|---|---|---|
| `VITE_API_URL` | `/api/v1` | Base de la API. En dev, ruta relativa via proxy. |

## Estructura

```
src/
├── components/{ui,shared}   # Shadcn UI + compartidos (FullScreenLoader)
├── core/                    # api, config, providers, routes (+guards), store
├── layouts/                 # AuthLayout, DashboardLayout
├── lib/                     # utils (cn), validators
└── modules/                 # auth, clients, shared (feature folders)
```

Flujo de datos obligatorio: `Screen -> hook (TanStack Query) -> service (Axios) -> API`.

## Autenticacion

Cookie httpOnly `zolug-auth` gestionada por el backend. El front **nunca** guarda
el token; Axios va con `withCredentials: true`. `authStore` (Zustand) guarda solo
una pista optimista de UX; la verdad del rol la da `useMe()`. El guard del cliente
es UX, no seguridad: la autorizacion real la hace el backend en cada endpoint.

## Desviaciones respecto a `CLAUDE.md`

Este scaffold es un MVP verificable; se documentan las diferencias con los ejemplos
de la spec (que aun no estan implementados en su totalidad):

1. **Tailwind v4** en lugar de una config clasica v3: se usa `@tailwindcss/vite` y
   el tema vive en `src/index.css` (`@theme`), sin `tailwind.config.js`. Es el
   camino recomendado hoy y con soporte oficial de shadcn.
2. **`env.ts`**: el esquema usa `z.string().min(1)` en vez de `z.string().url()`,
   porque `VITE_API_URL=/api/v1` es una ruta relativa (para el proxy) y no una URL
   absoluta valida; con `.url()` la app reventaria al arrancar en dev.
3. **`UserType`** vive en `modules/auth/types/auth.types.ts` (la spec lo referencia
   desde `modules/users`, un modulo aun no creado). `RoleRoute` importa desde ahi.
4. **`core/routes/index.tsx`**: se omiten las rutas de ejemplo `users` y
   `clients/create` de la spec, porque esos modulos/pantallas estan fuera del
   alcance de este scaffold y sus `import` lazy romperian el build. La estructura
   (guards envolventes + `lazy` por pantalla) se mantiene intacta.
5. Modulo `clients`: solo lectura (`useGetClients` con paginacion). Crear/editar
   quedan pendientes por alcance.
