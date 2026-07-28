# CobroZolug — Frontend

**Stack:** Vite + React 19 + TypeScript + React Router v7 + TanStack Query + Zustand + Tailwind + Shadcn UI

Lea siempre este archivo al inicio de una nueva conversación para comprender la arquitectura, los objetivos, el estilo y las limitaciones del proyecto.

> **Documento hermano obligatorio:** `../Docs/modelo-datos.md` es la **fuente única del modelo de datos**. Los tipos de TypeScript del front deben reflejar ese modelo, no inventarse. Si una entidad no está ahí, no existe.

---

## 🧭 Regla mental #1 — Esto es una SPA, no Next.js

Todo el código de esta aplicación se ejecuta **en el navegador del usuario**. No hay servidor, no hay Server Components, no hay `middleware.ts`, no hay Server Actions.

Consecuencias que atraviesan todo este documento:

| Next.js hacía | Aquí lo hace |
|---|---|
| Enrutamiento por carpetas (`app/`) | `core/routes/` — rutas declaradas en código |
| `middleware.ts` protegía en el servidor | **Nadie.** El guard vive en el cliente y es solo UX. La seguridad real es del backend. |
| `"use client"` | No existe. **Todo** es cliente. Nunca escribir `"use client"`. |
| `next/image`, `next/link`, `next/font` | `<img>`, `<Link>` de `react-router`, `@fontsource` o `<link>` en `index.html` |
| `process.env.NEXT_PUBLIC_*` | `import.meta.env.VITE_*` |
| SSR / metadata | `react-helmet-async` (o `document.title` en un hook) |

**Si en una respuesta aparece `next/`, `"use client"`, `page.tsx`, `layout.tsx` o `NEXT_PUBLIC_`, está mal.** No pertenece a este proyecto.

---

## 🧱 Estructura de directorios

```
src/
├── main.tsx                    # Punto de entrada. Monta <App />
├── App.tsx                     # <AppProviders><RouterProvider /></AppProviders>
├── vite-env.d.ts               # Tipado de import.meta.env
│
├── components/                 # Componentes compartidos por TODA la app
│   ├── ui/                     # Shadcn UI (button, input, table...). Generados por CLI, no editar a mano.
│   └── shared/                 # Propios y globales: DataTable, PageHeader, ConfirmDialog, Loader
│
├── core/                       # El núcleo. Nada de negocio vive aquí.
│   ├── api/
│   │   └── api.ts              # Instancia de Axios + interceptores (401)
│   ├── config/
│   │   ├── env.ts              # Lee y VALIDA import.meta.env con Zod. Único acceso a env.
│   │   └── constants.ts        # Constantes globales (UPPER_SNAKE_CASE)
│   ├── providers/
│   │   └── AppProviders.tsx    # QueryClientProvider + Toaster + ErrorBoundary
│   ├── routes/                 # ── ENRUTAMIENTO ──
│   │   ├── index.tsx           # createBrowserRouter: el árbol de rutas completo
│   │   ├── paths.ts            # ROUTES: constantes de URL. Fuente única de las rutas.
│   │   └── guards/
│   │       ├── ProtectedRoute.tsx    # Exige sesión
│   │       ├── PublicOnlyRoute.tsx   # Bloquea /login si ya hay sesión
│   │       └── RoleRoute.tsx         # Exige un rol (user_type) concreto
│   └── store/
│       ├── authStore.ts        # Zustand: user + isAuthenticated + _hasHydrated
│       └── uiStore.ts          # Zustand: sidebar, tema...
│
├── layouts/                    # Esqueletos visuales que envuelven rutas
│   ├── AuthLayout.tsx          # Pantalla centrada (login)
│   └── DashboardLayout.tsx     # Sidebar + navbar + <Outlet />
│
├── lib/
│   ├── utils.ts                # cn() de Shadcn
│   └── validators.ts           # Esquemas Zod compartidos
│
└── modules/                    # ── LÓGICA DE NEGOCIO (Feature Folders) ──
    ├── auth/
    │   ├── components/         # LoginForm
    │   ├── hooks/              # useLogin.ts, useLogout.ts, useMe.ts
    │   ├── services/           # auth.service.ts
    │   ├── types/              # auth.types.ts
    │   └── screens/            # LoginScreen.tsx
    │
    └── clients/                # Un módulo por entidad del modelo de datos
        ├── components/         # UI local del módulo (ClientCellTemplates.tsx)
        ├── hooks/              # useClients.ts, useCreateClient.ts, useUpdateClient.ts
        ├── services/           # clients.service.ts
        ├── types/              # clients.types.ts  ← espeja Docs/modelo-datos.md
        └── screens/            # ClientsScreen.tsx, CreateClientScreen.tsx, EditClientScreen.tsx
```

### Módulos previstos (del modelo de datos)

`auth` · `clients` · `credits` · `assignments` · `campaigns` · `portfolios` · `deciles` · `balances` · `processes` · `users` · `types` (catálogos `types_*`)

**Idioma: inglés**, igual que la base de datos y el backend. Un solo vocabulario en todo el stack: la tabla es `clients`, el módulo es `clients`, la ruta es `/dashboard/clients`. El español vive únicamente en los textos que lee el usuario.

---

## 🗺️ Enrutamiento (core/routes)

### 1. `paths.ts` — las URLs son constantes, nunca strings sueltos

Un string mágico repetido en 12 archivos es un bug esperando a que renombren la ruta.

```typescript
// core/routes/paths.ts
export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  CLIENTS: '/dashboard/clients',
  CLIENT_CREATE: '/dashboard/clients/create',
  CLIENT_EDIT: (clientId: string) => `/dashboard/clients/${clientId}/edit`,
  CREDITS: '/dashboard/credits',
  CREDIT_DETAIL: (operation: string) => `/dashboard/credits/${operation}`,
  NOT_FOUND: '*',
} as const;
```

**Regla:** ningún `<Link to="/dashboard/clients">` ni `navigate('/login')` con string literal. Siempre `ROUTES.CLIENTS`.

### 2. `index.tsx` — el árbol de rutas

Rutas anidadas: el layout es la ruta padre y los guards son rutas envolventes. Cada pantalla entra con `lazy` → cada módulo es su propio chunk y no se descarga hasta que se visita.

```typescript
// core/routes/index.tsx
import { createBrowserRouter, Navigate } from 'react-router';
import { ROUTES } from './paths';
import { ProtectedRoute } from './guards/ProtectedRoute';
import { PublicOnlyRoute } from './guards/PublicOnlyRoute';
import { RoleRoute } from './guards/RoleRoute';
import { AuthLayout } from '@/layouts/AuthLayout';
import { DashboardLayout } from '@/layouts/DashboardLayout';

export const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          {
            path: ROUTES.LOGIN,
            lazy: async () => {
              const { LoginScreen } = await import('@/modules/auth/screens/LoginScreen');
              return { Component: LoginScreen };
            },
          },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <DashboardLayout />,
        children: [
          { index: true, element: <Navigate to={ROUTES.CLIENTS} replace /> },
          {
            path: ROUTES.CLIENTS,
            lazy: async () => {
              const { ClientsScreen } = await import('@/modules/clients/screens/ClientsScreen');
              return { Component: ClientsScreen };
            },
          },
          {
            path: ROUTES.CLIENT_CREATE,
            lazy: async () => {
              const { CreateClientScreen } = await import('@/modules/clients/screens/CreateClientScreen');
              return { Component: CreateClientScreen };
            },
          },
          {
            // Rutas restringidas por rol: se envuelven en RoleRoute
            element: <RoleRoute allowed={['SUPER', 'ADMINISTRATOR']} />,
            children: [
              {
                path: '/dashboard/users',
                lazy: async () => {
                  const { UsersScreen } = await import('@/modules/users/screens/UsersScreen');
                  return { Component: UsersScreen };
                },
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: ROUTES.NOT_FOUND,
    lazy: async () => {
      const { NotFoundScreen } = await import('@/modules/shared/screens/NotFoundScreen');
      return { Component: NotFoundScreen };
    },
  },
]);
```

**Reglas de enrutamiento:**
- Las pantallas **siempre** entran con `lazy`. Nunca `import` estático de una `Screen` dentro de `core/routes`: eso mete todo el dashboard en el bundle inicial.
- **NO usar loaders/actions de React Router para datos.** El estado del servidor es de TanStack Query, y solo de él. Tener dos cachés compitiendo es fuente de bugs.
- Navegación: `useNavigate()` y `<Link>` de `react-router` (paquete `react-router`, **no** `react-router-dom`, que en v7 es solo un alias heredado).
- El `RoleRoute` se compone envolviendo, no con `if` dentro de la pantalla.

### 3. Los guards

```typescript
// core/routes/guards/ProtectedRoute.tsx
import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuthStore } from '@/core/store/authStore';
import { useMe } from '@/modules/auth/hooks/useMe';
import { FullScreenLoader } from '@/components/shared/FullScreenLoader';
import { ROUTES } from '../paths';

export const ProtectedRoute = () => {
  const location = useLocation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasHydrated = useAuthStore((state) => state._hasHydrated);
  const { isLoading: isVerifyingSession } = useMe();

  // 1. Zustand todavía no leyó localStorage: no sabemos si hay sesión.
  if (!hasHydrated) return <FullScreenLoader />;

  // 2. No hay sesión: al login, recordando a dónde quería ir.
  if (!isAuthenticated) {
    return <Navigate to={ROUTES.LOGIN} state={{ from: location.pathname }} replace />;
  }

  // 3. Hay sesión persistida, pero el servidor aún no la confirmó.
  //    Renderizar aquí mostraría el menú con un rol posiblemente falso.
  if (isVerifyingSession) return <FullScreenLoader />;

  return <Outlet />;
};
```

```typescript
// core/routes/guards/RoleRoute.tsx
import { Navigate, Outlet } from 'react-router';
import { useMe } from '@/modules/auth/hooks/useMe';
import { ROUTES } from '../paths';
import type { UserType } from '@/modules/users/types/users.types';

interface RoleRouteProps {
  allowed: readonly UserType[];
}

export const RoleRoute = ({ allowed }: RoleRouteProps) => {
  const { data: currentUser } = useMe();

  // El rol SIEMPRE sale de useMe (servidor), NUNCA del localStorage.
  if (!currentUser || !allowed.includes(currentUser.userType)) {
    return <Navigate to={ROUTES.DASHBOARD} replace />;
  }

  return <Outlet />;
};
```

---

## 🔒 Seguridad

> **Esta sección describe cómo DEBE construirse. Nada de esto está implementado todavía — el proyecto está vacío.**
> **Guía completa (backend incluido):** `../Docs/security-hardening-PORTABLE.md`. Si hay un conflicto entre ambos documentos, manda ese.

### La regla que gobierna todo lo demás

**El guard del cliente es experiencia de usuario, NO seguridad.**

`ProtectedRoute` y `RoleRoute` evitan que un usuario vea una pantalla que no le corresponde. **No impiden nada.** Todo el código de esta app se descarga al navegador: cualquiera puede abrir las devtools, editar el estado de Zustand y renderizar la pantalla de administración. Lo que ese atacante **no** puede hacer es obtener los datos, porque **el backend valida la sesión y el rol en cada endpoint**.

Corolario: **cada endpoint del backend debe autorizar por su cuenta.** Si una pantalla es solo para `ADMINISTRATOR`, su endpoint también. Ocultar el botón no protege el dato.

### Autenticación — cookie httpOnly

- El backend (NestJS) responde al login con una cookie **`httpOnly`** llamada `zolug-auth`. JavaScript **no puede leerla** — un XSS no puede robar la sesión.
- El front **nunca almacena el token**. Ni en `localStorage`, ni en Zustand, ni en memoria. No lo ve.
- Axios va con **`withCredentials: true`**: el navegador adjunta la cookie sola en cada petición.
- El logout llama a `POST /auth/logout` para que **el servidor** borre la cookie. Borrarla desde el cliente es imposible (es httpOnly) e innecesario.

Configuración que el backend debe cumplir (contrato):

```
Set-Cookie: zolug-auth=<jwt>; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=...
CORS: origin explícito (nunca '*'), credentials: true
```

**PROHIBIDO:**
- ❌ Guardar el token en `localStorage`, `sessionStorage` o Zustand.
- ❌ Añadir un campo `token` al `authStore`.
- ❌ Leer el rol desde `localStorage` para decidir un acceso.

### El `authStore` guarda UX, no verdad

```typescript
// core/store/authStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AuthUser } from '@/modules/auth/types/auth.types';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  _hasHydrated: boolean;        // true cuando Zustand terminó de leer localStorage
  setAuth: (user: AuthUser) => void;
  logout: () => void;
  setHasHydrated: (value: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      _hasHydrated: false,
      setAuth: (user) => set({ user, isAuthenticated: true }),
      logout: () => set({ user: null, isAuthenticated: false }),
      setHasHydrated: (value) => set({ _hasHydrated: value }),
    }),
    {
      name: 'zolug-auth-storage',
      onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
    }
  )
);
```

- **`_hasHydrated`** evita el parpadeo: sin él, el primer render cree que no hay sesión y patea al login a un usuario logueado.
- Lo que hay aquí es una **pista optimista** para pintar rápido. La **verdad** la da `useMe()` desde el servidor. Un usuario puede editar este `localStorage` y ponerse `SUPER`: no gana nada, porque los datos los sirve el backend y `useMe` lo desmiente al instante.

### `useMe` — la fuente de verdad del rol

```typescript
// modules/auth/hooks/useMe.ts
export const useMe = () => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return useQuery({
    queryKey: ['auth', 'me'],
    queryFn: authService.me,
    enabled: isAuthenticated,   // No dispara en /login
    retry: false,
    staleTime: 30_000,
    gcTime: 0,                  // El caché muere al hacer logout
  });
};
```

- `gcTime: 0` → al cerrar sesión no queda rastro del usuario anterior en el caché.
- **NUNCA** renderizar el dashboard antes de que `useMe` resuelva. Mostrar el menú con un rol *stale* del `localStorage` es exactamente el bug que `ProtectedRoute` previene en su paso 3.

### `api.ts` — Axios e interceptor 401

```typescript
// core/api/api.ts
import axios from 'axios';
import { env } from '@/core/config/env';
import { useAuthStore } from '@/core/store/authStore';
import { ROUTES } from '@/core/routes/paths';

export const api = axios.create({
  baseURL: env.API_URL,
  withCredentials: true,                          // Envía la cookie httpOnly
  headers: { 'Content-Type': 'application/json' },
});

// No hay interceptor de REQUEST para el token: la cookie la manda el navegador.

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const requestUrl: string = error.config?.url ?? '';
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/logout');

    if (error.response?.status === 401 && !isAuthEndpoint) {
      useAuthStore.getState().logout();
      window.location.href = ROUTES.LOGIN;       // Recarga dura: limpia todo el caché
    }
    return Promise.reject(error);
  }
);
```

- **SIEMPRE** excluir `/auth/login` y `/auth/logout` del interceptor 401. Sin eso, un login fallido dispara un logout que dispara otro 401: bucle infinito.

### Variables de entorno — **todo `VITE_` es público**

```typescript
// core/config/env.ts
import { z } from 'zod';

const envSchema = z.object({
  VITE_API_URL: z.string().url(),
});

const parsed = envSchema.safeParse(import.meta.env);
if (!parsed.success) {
  throw new Error(`Variables de entorno inválidas: ${parsed.error.message}`);
}

export const env = { API_URL: parsed.data.VITE_API_URL } as const;
```

- **Vite incrusta literalmente en el bundle JS toda variable que empiece por `VITE_`.** Queda a la vista de cualquiera que abra el navegador.
- ❌ **NUNCA** una API key, un secreto, una credencial de BD o un token en una `VITE_*`. Si es secreto, vive en el backend. Sin excepción.
- El acceso a `import.meta.env` ocurre **solo** en `core/config/env.ts`. En el resto del código se importa `env`. Así una variable faltante revienta al arrancar, no en producción a mitad de un flujo.

```env
# App/.env
VITE_API_URL=/api/v1        # en dev pasa por el proxy de Vite → mismo origen
```

### Otras reglas activas

- **XSS:** prohibido `dangerouslySetInnerHTML`. Si es inevitable, sanitizar con DOMPurify y justificarlo por escrito.
- **Validación de entrada:** todo formulario pasa por Zod (`react-hook-form` + `zodResolver`). Es UX; el backend revalida igual.
- **Datos sensibles:** este sistema maneja cédulas, teléfonos, salarios y afiliación a salud. Nunca loguear payloads de cliente en consola. Ningún `console.log` llega a producción.
- **Dev — proxy en vez de CORS:** en `vite.config.ts`, `server.proxy` apunta `/api` al backend. Así el front y la API comparten origen en desarrollo, la cookie `SameSite=Lax` funciona sin tocarla, y no hace falta relajar la cookie a `SameSite=None` solo para desarrollar.

```typescript
// vite.config.ts
export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  server: {
    port: 5173,
    proxy: {
      // El backend NestJS corre en el 8000. Ver Docs/security-hardening-PORTABLE.md
      '/api': { target: 'http://localhost:8000', changeOrigin: true },
    },
  },
});
```

---

## 📋 Regla de Módulos (Feature Architecture)

Separamos la **Ruta** (`core/routes`) de la **Pantalla** (`modules/*/screens`).

- **`core/routes/index.tsx`** solo dice *qué URL monta qué pantalla* y *quién puede entrar*. No contiene UI ni lógica.
- **`modules/[modulo]/screens/[X]Screen.tsx`** es la pantalla: compone la UI y consume los hooks del módulo. No sabe cuál es su URL.

Una pantalla **nunca** hace `fetch` directo ni llama a Axios: pide sus datos a un hook del módulo, y el hook al servicio.

```
Screen  →  hook (TanStack Query)  →  service (Axios)  →  API
```

```typescript
// modules/clients/screens/ClientsScreen.tsx
import { useNavigate } from 'react-router';
import { useGetClients } from '../hooks/useClients';
import { ROUTES } from '@/core/routes/paths';

export const ClientsScreen = () => {
  const navigate = useNavigate();
  const { data: clients, isLoading } = useGetClients();

  if (isLoading) return <TableSkeleton />;

  return (
    <section className="space-y-4">
      <PageHeader
        title="Clientes"
        onCreate={() => navigate(ROUTES.CLIENT_CREATE)}
      />
      <DataTable data={clients ?? []} columns={clientColumns} />
    </section>
  );
};
```

Si una pantalla pasa de ~150 líneas, se parte en componentes dentro de `modules/[modulo]/components/`.

---

## 📝 Convenciones de nomenclatura

| Elemento | Convención | Ejemplo |
|---|---|---|
| Carpeta de módulo | camelCase, **en inglés** | `clients`, `credits`, `clientJobs` |
| Segmento de URL | kebab-case, **en inglés** | `/dashboard/client-jobs` |
| Pantalla | `[Nombre]Screen.tsx` | `ClientsScreen.tsx`, `EditClientScreen.tsx` |
| Componente | PascalCase | `ClientForm.tsx` |
| Layout | `[Nombre]Layout.tsx` | `DashboardLayout.tsx` |
| Guard | `[Nombre]Route.tsx` | `ProtectedRoute.tsx` |
| Hook | `use[Nombre].ts` — siempre `.ts`, **nunca** `.tsx` | `useClients.ts` |
| Servicio | `[nombre].service.ts` | `clients.service.ts` |
| Tipos | `[nombre].types.ts` | `clients.types.ts` |
| Constante | UPPER_SNAKE_CASE | `API_BASE_URL` |

---

## 🛠️ Stack y prácticas

### TanStack Query (estado del servidor)

Es el **único** dueño de los datos que vienen de la API. Los hooks viven en `modules/[modulo]/hooks/`.

```typescript
// modules/clients/hooks/useClients.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { clientsService } from '../services/clients.service';

export const useGetClients = () =>
  useQuery({
    queryKey: ['clients'],
    queryFn: clientsService.getClients,
  });

export const useCreateClient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: clientsService.createClient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      toast.success('Cliente creado');
    },
    onError: (error: AxiosError<ApiError>) => {
      toast.error(error.response?.data?.message ?? 'Error al crear el cliente');
    },
  });
};
```

**Reglas:**
- **SIEMPRE** TanStack Query para datos del servidor. **NUNCA** `useState` + `useEffect` para traer datos.
- Queries: `useGet[Entidad]`. Mutations: `useCreate[Entidad]`, `useUpdate[Entidad]`, `useDelete[Entidad]`.
- `queryKey` por entidad y jerárquico: `['clients']`, `['clients', clientId]`.
- Invalidar las queries afectadas tras cada mutación exitosa.
- El QueryClient se configura en `core/providers/AppProviders.tsx`, no en `main.tsx`.

### Zustand (estado global de cliente)

Solo para lo que **no** viene del servidor: sesión (el objeto `user`, jamás el token), sidebar, tema. Si el dato vive en la base de datos, es de TanStack Query, no de Zustand.

### Shadcn UI + Tailwind

- Base en `@/components/ui`. Combinar clases con `cn()`.
- No escribir CSS personalizado; usar utilidades de Tailwind.
- `className={cn("flex gap-2", isActive && "bg-primary")}`

### Formularios

`react-hook-form` + `zod` + `zodResolver`. Los esquemas compartidos viven en `lib/validators.ts`; los específicos, en el módulo.

### Tipos: espejo del modelo de datos

Los tipos salen de `Docs/modelo-datos.md`. La BD usa `snake_case`, el código `camelCase` (regla ya fijada en el modelo, §2.1). El mapeo se hace **en el service**, no en la pantalla.

```typescript
// modules/clients/types/clients.types.ts
export type DocumentType = 'CC' | 'CE' | 'PA';

export interface Client {
  id: string;
  documentType: DocumentType;
  documentNumber: string;
  fullName: string;
  createdAt: string;
  updatedAt: string;
}
```

---

## 🎯 Estándares de código obligatorios

- **TypeScript estricto.** Prohibido `any`. Los tipos viven en `types/` del módulo.
- **Exportaciones nombradas.** `export const Componente`. No hay `export default` (ya no existe `page.tsx` que lo obligue).
- **Hooks puros.** Un hook en `.ts` devuelve datos y funciones, nunca JSX.
- **Punto y coma obligatorio** al final de cada declaración.
- **camelCase** para variables y funciones. Nunca `snake_case` ni `kebab-case`.
- **Nombres descriptivos.** Prohibido `x`, `temp`, `data`, `obj`, `n`.
- **`const` por defecto.** `let` solo si se reasigna. `var` nunca.
- **Funciones: verbo + objeto.** `calcularTotal()`, `obtenerCliente()`. No `total()`, `cliente()`.

```typescript
// ✅ CORRECTO
const clienteAutenticado = true;
const listaCreditos = [];
const obtenerSaldoTotal = () => {};
let contadorIntentos = 0;

// ❌ INCORRECTO
var x = true;
const temp = [];
const total = () => {};
```

### Comentarios

Solo para lógica no obvia. Nunca para narrar lo que el código ya dice. Cuando el *porqué* no se deduce del *qué*, se escribe `// Reason:`.

```typescript
// ✅ Útil
// Reason: la operación es credit_number ⧺ bank_code, concatenación y no suma.
// Si se trata como número, un crédito que empieza en 0 pierde el dígito.
const operation = `${creditNumber}${bankCode}`;

// ❌ Ruido
// Asignar el nombre
const fullName = 'Juan Pérez';
```

---

## 🔗 Aliases de importación

Configurados en `tsconfig.json` (`paths`) y resueltos por el plugin `vite-tsconfig-paths` — así no se duplican en `vite.config.ts`.

- `@/*` → `src/*`

```typescript
import { Button } from '@/components/ui/button';
import { ClientsScreen } from '@/modules/clients/screens/ClientsScreen';
import { useAuthStore } from '@/core/store/authStore';
import { ROUTES } from '@/core/routes/paths';
import { cn } from '@/lib/utils';
```

---

## ⚛️ Reglas de React

- Hooks personalizados para la lógica reutilizable.
- Componentes puros siempre que se pueda.
- `React.memo()` solo cuando haya un problema de rendimiento medido, no por reflejo.
- Nada de prop drilling: Zustand para estado compartido de UI.
- `Suspense` + `lazy` para lo pesado (tablas grandes, gráficos, mapas).

---

## 🧠 Comportamiento del agente

- **Nunca** proponer APIs de Next.js. Si la solución empieza por `next/`, está mal: ver la tabla de la regla mental #1.
- Al crear un módulo: generar la estructura completa (`components/`, `hooks/`, `services/`, `types/`, `screens/`), **registrar la ruta en `core/routes/paths.ts` y en `core/routes/index.tsx` con `lazy`**, y verificar que el guard correcto la envuelve.
- Los tipos se contrastan contra `Docs/modelo-datos.md`. Si una entidad o columna no está ahí, **preguntar** en vez de inventarla.
- Ante cualquier decisión de seguridad, releer la sección 🔒: **el guard del cliente es UX; la autorización real es del backend.**
- No asumir contexto faltante: preguntar.
- No alucinar librerías. Solo paquetes npm verificados.
- No borrar ni sobrescribir código existente salvo indicación explícita.
- Confirmar rutas de archivo y nombres de componente antes de referenciarlos.

---

## 📚 Documentación

Actualizar el `README.md` cuando se añadan funciones, cambien dependencias o se modifiquen los pasos de configuración. `Docs/modelo-datos.md` no se toca desde aquí: es propiedad del modelo de datos y solo el usuario decide sobre él.
