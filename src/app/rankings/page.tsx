/**
 * app/rankings/page.tsx — Página de Rankings
 *
 * Server Component que lee el searchParam `period` y fetchea los datos.
 * El PeriodSelector es Client Component para la interactividad.
 *
 * Caché: next: { revalidate: 3600 } — ver lib/api.ts
 */

import { Suspense } from "react";
import type { Metadata } from "next";
import { fetchRankings } from "@/lib/api";
import { formatDate, PERIOD_DESCRIPTIONS } from "@/lib/utils";
import { PeriodSelector } from "@/components/rankings/PeriodSelector";
import { RankingCard } from "@/components/rankings/RankingCard";
import { RankingsSkeleton } from "@/components/rankings/RankingsSkeleton";
import { TriggerCollectButton } from "@/components/rankings/TriggerCollectButton";
import type { Period } from "@/lib/types";
import { Calendar, RefreshCw } from "lucide-react";

// ─────────────────────────────────────────────
// Metadata dinámica según período
// ─────────────────────────────────────────────

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}): Promise<Metadata> {
  const { period = "daily" } = await searchParams;
  const periodLabels: Record<string, string> = {
    daily: "Diario",
    weekly: "Semanal",
    monthly: "Mensual",
  };
  return {
    title: `Rankings ${periodLabels[period] ?? "Diario"}`,
    description: `Ranking ${periodLabels[period]?.toLowerCase()} de streamers y youtubers argentinos`,
  };
}

// ─────────────────────────────────────────────
// Rankings Page (Server Component)
// ─────────────────────────────────────────────

export default async function RankingsPage({
  searchParams,
}: {
  searchParams: Promise<{ period?: string }>;
}) {
  const { period: rawPeriod = "daily" } = await searchParams;
  const period: Period = ["daily", "weekly", "monthly"].includes(rawPeriod)
    ? (rawPeriod as Period)
    : "daily";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="rank-number text-4xl sm:text-5xl font-bold text-[var(--text-primary)] leading-none mb-2">
              RANKING
            </h1>
            <Suspense fallback={<div className="h-4 w-48 bg-[var(--surface)] rounded animate-pulse" />}>
              <RankingSubtitle period={period} />
            </Suspense>
          </div>

          {/* Trigger collect button (admin) */}
          <TriggerCollectButton />
        </div>

        {/* Period description */}
        <p className="text-[var(--text-secondary)] text-sm mt-4">
          {PERIOD_DESCRIPTIONS[period]}
        </p>
      </div>

      {/* Period Selector — Client Component */}
      <PeriodSelector currentPeriod={period} />

      {/* Rankings List */}
      <div className="mt-6">
        <Suspense key={period} fallback={<RankingsSkeleton count={10} />}>
          <RankingsList period={period} />
        </Suspense>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Sub-componentes async
// ─────────────────────────────────────────────

async function RankingSubtitle({ period }: { period: Period }) {
  const data = await fetchRankings(period);
  return (
    <div className="flex items-center gap-2 text-[var(--text-muted)] text-sm">
      <Calendar size={13} />
      <span className="capitalize">{formatDate(data.date)}</span>
    </div>
  );
}

async function RankingsList({ period }: { period: Period }) {
  const data = await fetchRankings(period);

  if (!data.rankings || data.rankings.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
        <RefreshCw size={40} className="text-[var(--text-muted)]" />
        <p className="text-[var(--text-secondary)] text-lg font-medium">
          Sin datos disponibles
        </p>
        <p className="text-[var(--text-muted)] text-sm max-w-sm">
          Todavía no hay snapshots en la base de datos. Ejecutá el endpoint{" "}
          <code className="text-[var(--accent)] bg-[var(--surface)] px-1 rounded">
            POST /api/metrics/collect
          </code>{" "}
          para iniciar la recolección, o usá el botón de arriba.
        </p>
      </div>
    );
  }

  return (
    <ol className="flex flex-col gap-3" aria-label={`Ranking ${period} de streamers`}>
      {data.rankings.map((entry, i) => (
        <li key={entry.channel.id} className="stagger-item">
          <RankingCard entry={entry} period={period} />
        </li>
      ))}
    </ol>
  );
}
