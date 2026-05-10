"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/utils";
import type { Period } from "@/lib/types";

const PERIODS: { value: Period; label: string; shortLabel: string }[] = [
  { value: "daily", label: "Hoy", shortLabel: "24H" },
  { value: "weekly", label: "Esta semana", shortLabel: "7D" },
  { value: "monthly", label: "Este mes", shortLabel: "30D" },
];

interface PeriodSelectorProps {
  currentPeriod: Period;
}

/**
 * PeriodSelector — tabs client-side que actualizan el searchParam `period`.
 *
 * Usa useTransition para marcar la navegación como no-urgente,
 * permitiendo que el Suspense boundary muestre el fallback mientras
 * Next.js hace streaming del nuevo Server Component.
 */
export function PeriodSelector({ currentPeriod }: PeriodSelectorProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function handlePeriodChange(period: Period) {
    if (period === currentPeriod) return;
    startTransition(() => {
      router.push(`/rankings?period=${period}`, { scroll: false });
    });
  }

  return (
    <div
      role="tablist"
      aria-label="Seleccionar período del ranking"
      className="flex gap-2 flex-wrap"
    >
      {PERIODS.map(({ value, label, shortLabel }) => {
        const isActive = value === currentPeriod;
        return (
          <button
            key={value}
            role="tab"
            aria-selected={isActive}
            aria-controls="rankings-list"
            onClick={() => handlePeriodChange(value)}
            disabled={isPending && !isActive}
            className={cn(
              "relative px-4 py-2 rounded-xl text-sm font-medium transition-all",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
              "focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg)]",
              isActive
                ? "bg-[var(--accent)] text-black shadow-sm shadow-[var(--accent)]/20"
                : "bg-[var(--surface)] border border-[var(--surface-border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:border-[var(--accent)]/40"
            )}
          >
            <span className="hidden sm:inline">{label}</span>
            <span className="sm:hidden">{shortLabel}</span>

            {/* Loading indicator dentro del tab activo */}
            {isPending && isActive && (
              <span className="absolute inset-0 rounded-xl border-2 border-black/20 animate-pulse" aria-hidden="true" />
            )}
          </button>
        );
      })}

      {/* Global pending overlay — accesible */}
      {isPending && (
        <span className="sr-only" aria-live="polite" aria-atomic="true">
          Cargando ranking...
        </span>
      )}
    </div>
  );
}
