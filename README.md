# 🏆 Streaming Rankings AR — Frontend

Dashboard en tiempo real para el ranking de streamers y youtubers argentinos.  
Construido con **Next.js 15** + **React 19** + **Tailwind CSS** + **Zustand**.

---

## 📋 Tabla de contenidos

1. [Instalación rápida](#instalación-rápida)
2. [Estructura del proyecto](#estructura-del-proyecto)
3. [Cómo funciona Next.js (para vos que estás aprendiendo)](#cómo-funciona-nextjs)
4. [Estrategia de caché](#estrategia-de-caché)
5. [Sistema de temas (Dark/Light)](#sistema-de-temas)
6. [Estado global con Zustand](#estado-global-con-zustand)
7. [Componentes principales](#componentes-principales)
8. [Variables de entorno](#variables-de-entorno)
9. [Scripts disponibles](#scripts-disponibles)

---

## Instalación rápida

```bash
# 1. Clonar / copiar la carpeta
cd streaming-rankings-front

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.local.example .env.local
# Editar .env.local y poner la URL de tu backend

# 4. Correr en desarrollo
npm run dev
# → http://localhost:3001 (el backend usa el :3000)
```

> **Requisito:** el backend NestJS tiene que estar corriendo antes de levantar el front.

---

## Estructura del proyecto

```
src/
├── app/                        ← Rutas de la app (App Router de Next.js)
│   ├── layout.tsx              ← Layout raíz: fuentes, Header, Footer, providers
│   ├── page.tsx                ← Página de inicio (/)
│   ├── globals.css             ← Estilos globales + variables CSS del tema
│   ├── actions.ts              ← Server Actions (revalidar caché)
│   ├── rankings/
│   │   ├── page.tsx            ← Página /rankings con selector de período
│   │   ├── loading.tsx         ← Skeleton mientras carga (streaming)
│   │   └── error.tsx           ← Manejo de errores de la página
│   └── channels/[id]/
│       ├── page.tsx            ← Detalle de canal: stats + chart + IA
│       └── loading.tsx         ← Skeleton de carga
│
├── components/
│   ├── layout/
│   │   ├── Header.tsx          ← Navegación sticky + ThemeToggle
│   │   └── Footer.tsx          ← Footer con info del stack
│   ├── ui/                     ← Primitivos reutilizables
│   │   ├── Badge.tsx           ← Tag de colores (default/accent/success/...)
│   │   ├── Button.tsx          ← Botón con variantes y loading state
│   │   ├── Card.tsx            ← Contenedor con borde adaptado al tema
│   │   ├── Skeleton.tsx        ← Placeholder animado de carga
│   │   └── ThemeToggle.tsx     ← Botón Sol/Luna para cambiar tema
│   ├── rankings/
│   │   ├── RankingCard.tsx     ← Tarjeta principal de cada canal en el ranking
│   │   ├── PeriodSelector.tsx  ← Tabs Hoy / Esta semana / Este mes
│   │   ├── GrowthBadge.tsx     ← Badge "+12.3K" con color semántico
│   │   ├── RankingsSkeleton.tsx← Lista de skeletons mientras carga
│   │   └── TriggerCollectButton.tsx ← Botón admin para recolección manual
│   └── channels/
│       ├── AiInsightCard.tsx   ← Card con análisis de Gemini (accordion)
│       └── ChannelHistoryChart.tsx ← Gráfico de línea con recharts
│
├── lib/
│   ├── types.ts                ← Tipos TypeScript espejo del backend
│   ├── api.ts                  ← Funciones fetch con configuración de caché
│   └── utils.ts                ← Helpers: formatBigNumber, formatDate, cn(), etc.
│
├── store/
│   └── useAppStore.ts          ← Store Zustand: tema + UI state
│
└── providers/
    └── ThemeProvider.tsx       ← Aplica clase "dark" al <html>
```

---

## Cómo funciona Next.js

Esta sección es especialmente para vos que estás aprendiendo Next.js 15.  
Las diferencias con React puro son importantes de entender.

### App Router y el sistema de carpetas

En Next.js 15 (App Router), **la estructura de carpetas ES la estructura de rutas**:

```
app/page.tsx              →  http://localhost:3001/
app/rankings/page.tsx     →  http://localhost:3001/rankings
app/channels/[id]/page.tsx →  http://localhost:3001/channels/abc123
```

El `[id]` entre corchetes es un **segmento dinámico** — equivale a `:id` en Express.  
Podés leerlo con `const { id } = await params;` dentro del componente.

### Server Components vs Client Components

Este es el concepto más importante de React 19 + Next.js 15:

| | **Server Component** (por defecto) | **Client Component** (`"use client"`) |
|---|---|---|
| **Corre en** | Servidor (Node.js) | Browser |
| **Puede usar** | `await fetch()`, acceso a BD, variables de entorno secretas | `useState`, `useEffect`, event listeners, Web APIs |
| **No puede usar** | `useState`, `useEffect`, eventos del browser | Variables de entorno del servidor |
| **Ejemplo en este proyecto** | `app/rankings/page.tsx` | `PeriodSelector.tsx`, `RankingCard.tsx` |

**Regla práctica:**  
- Empezá todo como Server Component (sin `"use client"`)
- Agregá `"use client"` solo cuando necesitás interactividad (clicks, estado, animaciones)

```tsx
// ✅ Server Component — fetchea datos en el servidor
// app/rankings/page.tsx
export default async function RankingsPage() {
  const data = await fetchRankings("daily"); // Corre en Node.js, no en el browser
  return <RankingCard entry={data.rankings[0]} />;
}

// ✅ Client Component — maneja interactividad
// components/rankings/PeriodSelector.tsx
"use client";
export function PeriodSelector() {
  const router = useRouter(); // Solo disponible en el cliente
  return <button onClick={() => router.push("/rankings?period=weekly")}>Semana</button>;
}
```

### Suspense y Streaming

```tsx
// En vez de bloquear toda la página mientras carga,
// Next.js hace "streaming": muestra el skeleton inmediatamente
// y va reemplazando con datos reales a medida que llegan

<Suspense fallback={<RankingsSkeleton />}>
  <RankingsList period="daily" />  {/* Este componente hace await fetch() */}
</Suspense>
```

El `loading.tsx` dentro de cada carpeta de ruta es el fallback automático de Suspense para toda la página.

### layout.tsx y anidamiento

El `app/layout.tsx` es el **wrapper de toda la app**. Todo lo que ponés ahí aparece en todas las páginas:

```tsx
// app/layout.tsx
export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <Header />          {/* Aparece en TODAS las páginas */}
        <main>{children}</main>  {/* Acá va el contenido de cada page.tsx */}
        <Footer />          {/* Aparece en TODAS las páginas */}
      </body>
    </html>
  );
}
```

### searchParams — parámetros de URL en Server Components

```tsx
// /rankings?period=weekly
// app/rankings/page.tsx

export default async function RankingsPage({
  searchParams,  // ← Next.js te pasa esto automáticamente
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const { period = "daily" } = await searchParams;
  // period === "weekly"
}
```

### Server Actions (`app/actions.ts`)

Los Server Actions son **funciones que se marcan con `"use server"`** y que podés llamar desde componentes cliente como si fueran funciones normales, pero corren en el servidor:

```tsx
// app/actions.ts
"use server";
export async function revalidateRankingsAction() {
  await triggerMetricsCollection(); // Llama al backend
  revalidateTag("rankings");        // Invalida el caché de Next.js
}

// En un Client Component:
"use client";
import { revalidateRankingsAction } from "@/app/actions";

function MyButton() {
  return (
    <button onClick={async () => {
      await revalidateRankingsAction(); // Corre en el servidor, no en el browser
    }}>
      Actualizar
    </button>
  );
}
```

---

## Estrategia de caché

Este es uno de los puntos más importantes y donde Next.js brilla.

### El problema

El backend captura métricas **una vez al día a las 23:00 ART**. Si Next.js llamara al backend en cada request de usuario, haríamos miles de requests innecesarios al día.

### La solución: `next: { revalidate, tags }`

```ts
// src/lib/api.ts
const res = await fetch(`${BASE}/rankings?period=daily`, {
  next: {
    revalidate: 3600,          // ← Guardar en caché por 1 hora
    tags: ["rankings", "rankings-daily"],  // ← Etiqueta para invalidar manualmente
  },
});
```

**Cómo funciona:**

```
Usuario 1 visita /rankings a las 14:00
  → Next.js llama al backend ✅
  → Guarda la respuesta en caché

Usuario 2 visita /rankings a las 14:30
  → Next.js devuelve la respuesta cacheada ⚡ (sin llamar al backend)

A las 15:00 (1 hora después)
  → El caché expira
  → El próximo usuario dispara una nueva llamada al backend
```

### Invalidación manual (on-demand)

Cuando hacés click en "Recolectar ahora", el Server Action hace:

```ts
// app/actions.ts
revalidateTag("rankings");  // ← Elimina el caché de rankings inmediatamente
```

Así el próximo request muestra datos frescos sin esperar la hora.

### Resumen de tiempos de revalidación

| Dato | Revalidación | Tag |
|---|---|---|
| Rankings (daily/weekly/monthly) | 1 hora (3600s) | `rankings`, `rankings-{period}` |
| Historial de canal | 1 hora (3600s) | `history`, `history-{channelId}` |
| Lista de canales | 5 minutos (300s) | `channels` |

---

## Sistema de temas

### Arquitectura elegida

```
Zustand store (persiste en localStorage)
    ↓ theme: "dark" | "light"
ThemeProvider (Client Component)
    ↓ useEffect → document.documentElement.classList
<html class="dark"> o <html class="">
    ↓ Tailwind lee la clase "dark"
CSS variables en globals.css
```

### Por qué CSS variables en vez de solo Tailwind

```css
/* globals.css */
:root {
  --surface: #111827;        /* Dark */
  --text-primary: #F0F4FF;
}
:root.light {
  --surface: #FFFFFF;        /* Light */
  --text-primary: #0D1220;
}
```

```tsx
// En los componentes usamos las variables directamente:
<div className="bg-[var(--surface)] text-[var(--text-primary)]">
```

Esto funciona aunque Tailwind no sepa el tema actual — la variable CSS se actualiza automáticamente.

### Flujo del toggle

```
Usuario hace click en ThemeToggle
  → useToggleTheme() del store de Zustand
  → store.theme cambia de "dark" a "light"
  → ThemeProvider detecta el cambio (useEffect)
  → Agrega/quita clase "dark" del <html>
  → Los CSS variables se actualizan
  → Tailwind aplica las clases dark: correctamente
  → Zustand persist guarda el tema en localStorage
  → En la próxima visita, el tema recordado se restaura
```

---

## Estado global con Zustand

El store está en `src/store/useAppStore.ts`:

```ts
// Lo que guarda el store:
{
  theme: "dark" | "light",           // Persiste en localStorage
  expandedInsightId: string | null,   // NO persiste (solo UI temporal)
}
```

### Cómo usarlo

```tsx
// Opción 1: selector específico (mejor performance)
import { useTheme, useToggleTheme } from "@/store/useAppStore";

function MyComponent() {
  const theme = useTheme();           // Solo re-renderiza cuando theme cambia
  const toggle = useToggleTheme();
  return <button onClick={toggle}>{theme}</button>;
}

// Opción 2: acceso directo al store
import { useAppStore } from "@/store/useAppStore";

function MyComponent() {
  const { theme, toggleTheme } = useAppStore();
}
```

### Por qué Zustand y no Context

| | **Context + useState** | **Zustand** |
|---|---|---|
| Performance | Re-renderiza todo el árbol cuando cambia cualquier valor | Solo re-renderiza los componentes que usan el selector específico |
| Persistencia | Manual (localStorage en useEffect) | Automática con el middleware `persist` |
| DevTools | No | Sí (Zustand DevTools) |
| Boilerplate | Mucho (Provider, hook, etc.) | Mínimo |

Para este caso, Zustand es overkill para solo el tema — pero te prepara para escalar cuando agregues filtros, favoritos, etc.

---

## Componentes principales

### `RankingCard`

El componente visual central. Recibe un `RankingEntry` y muestra:
- Rank badge (dorado/plata/bronce para top 3)
- Thumbnail + nombre + handle
- Suscriptores + delta de crecimiento
- Vistas + delta
- Accordion con el análisis de IA

```tsx
<RankingCard entry={rankingEntry} period="daily" />
```

### `PeriodSelector`

Tabs cliente que cambian el `?period=` de la URL sin recargar la página completa. Usa `useTransition` para mostrar feedback visual mientras Next.js hace streaming del nuevo Server Component.

### `ChannelHistoryChart`

Gráfico de línea construido con **recharts**. Es un Client Component porque recharts usa APIs del browser. Los datos vienen del Server Component padre vía props (no hace fetch propio).

### `AiInsightCard`

Muestra el análisis generado por Gemini 2.5 Flash. Tiene dos modos:
- **Normal**: Card con accordion propio (para la página de canal)
- **Compact**: Solo el texto (para dentro del RankingCard)

### `GrowthBadge`

Badge que muestra el delta de crecimiento con color semántico:
- Verde: crecimiento positivo (+12.3K)
- Rojo: pérdida (-5K)
- Gris: sin cambio (—)

### `TriggerCollectButton`

Botón que llama al Server Action `revalidateRankingsAction()`, que a su vez:
1. Hace `POST /api/metrics/collect` al backend
2. Invalida el caché con `revalidateTag("rankings")`

---

## Variables de entorno

Copiá `.env.local.example` a `.env.local`:

```env
# URL del backend NestJS
NEXT_PUBLIC_API_URL=http://localhost:3000

# Tiempo de caché en segundos (1 hora por defecto)
NEXT_PUBLIC_REVALIDATE_SECONDS=3600
```

> Las variables con `NEXT_PUBLIC_` son visibles en el browser.  
> Las variables sin ese prefijo son solo del servidor (para futuros secrets).

---

## Scripts disponibles

```bash
npm run dev      # Desarrollo con Turbopack (más rápido que webpack)
npm run build    # Build de producción
npm run start    # Servidor de producción (requiere npm run build primero)
npm run lint     # Linter con ESLint
```

---

## Stack técnico

| Librería | Versión | Para qué |
|---|---|---|
| Next.js | 15 | Framework con App Router, RSC, caché |
| React | 19 | UI con Server Components y `use()` hook |
| TypeScript | 5 | Tipado estático |
| Tailwind CSS | 3.4 | Estilos utility-first |
| Zustand | 5 | Estado global (tema, UI) |
| recharts | 2.15 | Gráfico de historial |
| lucide-react | 0.468 | Íconos |
| next/font | — | Fuentes optimizadas sin layout shift |

---

## Fuentes tipográficas

| Fuente | Uso | Clase CSS |
|---|---|---|
| **Oswald** | Números de rank, títulos grandes | `rank-number` (clase global) |
| **Plus Jakarta Sans** | Texto general, body | `font-body` (default) |
| **JetBrains Mono** | Stats: suscriptores, vistas | `stat-number` (clase global) |

---

*Frontend construido para el proyecto streaming-rankings. Backend: NestJS + Prisma + PostgreSQL (Neon). Análisis de IA: Gemini 2.5 Flash.*
