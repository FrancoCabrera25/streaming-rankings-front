import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

// Merges Tailwind classes safely
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─────────────────────────────────────────────
// Formateo de números grandes (suscriptores, vistas)
// ─────────────────────────────────────────────

export function formatBigNumber(value: string | number): string {
  const n = typeof value === "string" ? Number(value) : value;

  if (isNaN(n)) return "—";
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString("es-AR");
}

// Formatea con signo (para deltas de crecimiento)
export function formatDelta(value: string): { text: string; positive: boolean; zero: boolean } {
  const n = Number(value);
  const zero = n === 0;
  const positive = n > 0;
  const text = zero ? "—" : `${positive ? "+" : ""}${formatBigNumber(Math.abs(n))}`;
  return { text, positive, zero };
}

// ─────────────────────────────────────────────
// Formateo de fechas
// ─────────────────────────────────────────────

function parseLocalDate(dateStr: string): Date {
  return /^\d{4}-\d{2}-\d{2}T00:00:00(?:\.000)?Z$/.test(dateStr)
    ? new Date(dateStr.slice(0, -1))
    : new Date(dateStr);
}

export function formatDate(dateStr: string | null): string {
  if (!dateStr) return "—";

  const date = parseLocalDate(dateStr);
  return date.toLocaleDateString("es-AR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "America/Argentina/Buenos_Aires",
  });
}

export function formatShortDate(dateStr: string): string {
  const date = parseLocalDate(dateStr);
  return date.toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "America/Argentina/Buenos_Aires",
  });
}

// ─────────────────────────────────────────────
// Labels de período
// ─────────────────────────────────────────────

export const PERIOD_LABELS: Record<string, string> = {
  daily: "Hoy",
  weekly: "Esta semana",
  monthly: "Este mes",
};

export const PERIOD_DESCRIPTIONS: Record<string, string> = {
  daily: "Crecimiento en las últimas 24 horas",
  weekly: "Crecimiento en los últimos 7 días",
  monthly: "Crecimiento en los últimos 30 días",
};

// Rank badge style by position
export function getRankStyle(rank: number): {
  bg: string;
  text: string;
  glow: boolean;
} {
  if (rank === 1) return { bg: "bg-amber-400/20 border border-amber-400/50", text: "text-amber-400", glow: true };
  if (rank === 2) return { bg: "bg-slate-400/20 border border-slate-400/40", text: "text-slate-300", glow: false };
  if (rank === 3) return { bg: "bg-orange-700/20 border border-orange-700/40", text: "text-orange-400", glow: false };
  return { bg: "bg-surface border border-surface-border", text: "text-text-secondary", glow: false };
}
