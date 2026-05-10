/**
 * app/page.tsx — Página principal
 *
 * Server Component que muestra:
 *  - Hero con el ranking del día (top 3)
 *  - Link a la página completa de rankings
 *
 * Usa fetchRankings con revalidate:3600 para no llamar al backend en cada request.
 */

import { Suspense } from "react";
import Link from "next/link";
import { fetchRankings } from "@/lib/api";
import { formatDate, formatBigNumber, PERIOD_LABELS } from "@/lib/utils";
import { RankingCard } from "@/components/rankings/RankingCard";
import { RankingsSkeleton } from "@/components/rankings/RankingsSkeleton";
import { TrendingUp, ArrowRight, Zap, BarChart2 } from "lucide-react";

// ─────────────────────────────────────────────
// Home Page (Server Component)
// ─────────────────────────────────────────────

export default async function HomePage() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--surface-border)]">
        {/* Grid background */}
        <div className="absolute inset-0 bg-grid opacity-30 pointer-events-none" />
        {/* Glow radial */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-[var(--accent)] opacity-5 blur-[80px] pointer-events-none" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
          <div className="flex flex-col items-center text-center gap-6">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/5 text-[var(--accent)] text-sm font-medium">
              <Zap size={13} className="fill-current" />
              <span>Actualizado diariamente a las 23:00 ART</span>
            </div>

            {/* Heading */}
            <h1 className="rank-number text-5xl sm:text-7xl md:text-8xl font-bold leading-none text-gradient-accent">
              STREAMING
              <br />
              <span className="text-[var(--text-primary)]">RANKINGS</span>
            </h1>

            <p className="text-[var(--text-secondary)] text-lg max-w-xl leading-relaxed">
              El ranking definitivo del streaming argentino. Análisis diario de crecimiento
              de suscriptores, vistas y tendencias con inteligencia artificial.
            </p>

            {/* CTA */}
            <Link
              href="/rankings"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--accent)] text-black font-semibold hover:bg-[var(--accent)]/90 transition-all hover:scale-105 active:scale-95"
            >
              Ver ranking completo
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Top 3 preview */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-400/10">
              <TrendingUp size={20} className="text-amber-400" />
            </div>
            <div>
              <h2 className="font-semibold text-[var(--text-primary)] text-lg">
                Top Streamers Hoy
              </h2>
              <Suspense fallback={<span className="text-xs text-[var(--text-muted)]">Cargando fecha...</span>}>
                <DateDisplay />
              </Suspense>
            </div>
          </div>
          <Link
            href="/rankings"
            className="hidden sm:inline-flex items-center gap-1.5 text-sm text-[var(--accent)] hover:underline font-medium"
          >
            Ver todos
            <ArrowRight size={14} />
          </Link>
        </div>

        <Suspense fallback={<RankingsSkeleton count={3} />}>
          <TopRankings />
        </Suspense>

        <div className="mt-6 flex justify-center sm:hidden">
          <Link
            href="/rankings"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-[var(--surface-border)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--accent)] transition-colors text-sm font-medium"
          >
            Ver ranking completo
            <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      {/* Stats strip */}
      <section className="border-t border-[var(--surface-border)] bg-[var(--bg-subtle)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <Suspense fallback={<div className="h-16 animate-pulse" />}>
            <StatsStrip />
          </Suspense>
        </div>
      </section>

      {/* Periods CTA */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <h2 className="font-semibold text-[var(--text-primary)] text-lg mb-6 flex items-center gap-2">
          <BarChart2 size={18} className="text-[var(--accent)]" />
          Explorá por período
        </h2>
        <div className="grid sm:grid-cols-3 gap-4">
          {(["daily", "weekly", "monthly"] as const).map((period) => (
            <Link
              key={period}
              href={`/rankings?period=${period}`}
              className="group p-5 rounded-xl border border-[var(--surface-border)] bg-[var(--surface)] hover:border-[var(--accent)] hover:bg-[var(--surface-raised)] transition-all card-hover"
            >
              <div className="rank-number text-3xl text-[var(--accent)] mb-2 group-hover:scale-110 transition-transform origin-left">
                {period === "daily" ? "24H" : period === "weekly" ? "7D" : "30D"}
              </div>
              <div className="font-semibold text-[var(--text-primary)]">
                {PERIOD_LABELS[period]}
              </div>
              <div className="text-sm text-[var(--text-secondary)] mt-1">
                {period === "daily" ? "Crecimiento diario" : period === "weekly" ? "Crecimiento semanal" : "Crecimiento mensual"}
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

// ─────────────────────────────────────────────
// Sub-componentes async (Server Components)
// ─────────────────────────────────────────────

async function TopRankings() {
  const data = await fetchRankings("daily");
  console.log("TopRankings data:", data);
  const top3 = data.rankings.slice(0, 3);

  if (top3.length === 0) {
    return (
      <div className="text-center py-12 text-[var(--text-muted)]">
        Sin datos todavía. Ejecutá <code className="text-[var(--accent)]">POST /api/metrics/collect</code> para iniciar la recolección.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      {top3.map((entry, i) => (
        <div key={entry.channel.id} className="stagger-item" style={{ "--i": i } as React.CSSProperties}>
          <RankingCard entry={entry} period="daily" />
        </div>
      ))}
    </div>
  );
}

async function DateDisplay() {
  const data = await fetchRankings("daily");
  return (
    <p className="text-xs text-[var(--text-muted)] capitalize">
      {formatDate(data.date)}
    </p>
  );
}

async function StatsStrip() {
  const data = await fetchRankings("daily");
  const totalSubs = data.rankings.reduce((acc, r) => acc + Number(r.subscribers), 0);
  const totalGrowth = data.rankings.reduce((acc, r) => acc + Number(r.growth.subscribers), 0);
  const withInsights = data.rankings.filter((r) => r.aiInsight).length;

  const stats = [
    { label: "Canales rankeados", value: data.rankings.length.toString(), unit: "" },
    { label: "Total suscriptores", value: formatBigNumber(totalSubs), unit: "" },
    { label: "Nuevos subs hoy", value: `+${formatBigNumber(totalGrowth)}`, unit: "" },
    { label: "Análisis de IA", value: withInsights.toString(), unit: "canales" },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
      {stats.map((stat) => (
        <div key={stat.label} className="text-center">
          <div className="stat-number text-2xl sm:text-3xl text-[var(--accent)]">
            {stat.value}
            {stat.unit && <span className="text-base ml-1 text-[var(--text-secondary)]">{stat.unit}</span>}
          </div>
          <div className="text-xs text-[var(--text-muted)] mt-1">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
