/**
 * app/channels/[id]/page.tsx — Detalle de un canal
 *
 * Server Component que carga:
 *  1. Historial de snapshots (30 días)
 *  2. El último ranking para obtener los datos actuales del canal
 */

import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { fetchRankings, fetchChannelHistory } from "@/lib/api";
import { formatBigNumber, formatDate, formatDelta } from "@/lib/utils";
import { ChannelHistoryChart } from "@/components/channels/ChannelHistoryChart";
import { AiInsightCard } from "@/components/channels/AiInsightCard";
import { GrowthBadge } from "@/components/rankings/GrowthBadge";
import { ArrowLeft, Users, Eye, Video, TrendingUp } from "lucide-react";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  try {
    const rankings = await fetchRankings("daily");
    const entry = rankings.rankings.find((r) => r.channel.id === id);
    if (entry) {
      return {
        title: entry.channel.name,
        description: `Estadísticas y análisis de ${entry.channel.name} en Streaming Rankings AR`,
      };
    }
  } catch {}
  return { title: "Canal" };
}

export default async function ChannelPage({ params }: PageProps) {
  const { id } = await params;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Back */}
      <Link
        href="/rankings"
        className="inline-flex items-center gap-2 text-sm text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors mb-8 group"
      >
        <ArrowLeft size={15} className="group-hover:-translate-x-1 transition-transform" />
        Volver al ranking
      </Link>

      <Suspense fallback={<ChannelHeaderSkeleton />}>
        <ChannelHeader channelId={id} />
      </Suspense>

      {/* Stats cards */}
      <Suspense fallback={<div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8"><div className="h-24 bg-[var(--surface)] rounded-xl animate-pulse col-span-2 sm:col-span-4" /></div>}>
        <ChannelStats channelId={id} />
      </Suspense>

      {/* History Chart */}
      <div className="mt-8 p-6 rounded-2xl border border-[var(--surface-border)] bg-[var(--surface)]">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp size={18} className="text-[var(--accent)]" />
          <h2 className="font-semibold text-[var(--text-primary)]">Historial de crecimiento</h2>
          <span className="text-xs text-[var(--text-muted)] ml-auto">Últimos 30 días</span>
        </div>
        <Suspense fallback={<div className="h-64 bg-[var(--bg-subtle)] rounded-xl animate-pulse" />}>
          <ChannelChartWrapper channelId={id} />
        </Suspense>
      </div>

      {/* AI Insight */}
      <div className="mt-6">
        <Suspense fallback={<div className="h-32 bg-[var(--surface)] rounded-2xl animate-pulse" />}>
          <ChannelInsight channelId={id} />
        </Suspense>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Sub-componentes async
// ─────────────────────────────────────────────

async function ChannelHeader({ channelId }: { channelId: string }) {
  const rankings = await fetchRankings("daily");
  const entry = rankings.rankings.find((r) => r.channel.id === channelId);

  if (!entry) {
    return (
      <div className="flex items-center gap-4">
        <div className="w-20 h-20 rounded-full bg-[var(--surface)] border border-[var(--surface-border)]" />
        <div>
          <h1 className="rank-number text-4xl font-bold text-[var(--text-primary)]">Canal</h1>
          <p className="text-[var(--text-muted)] text-sm">Sin datos disponibles para hoy</p>
        </div>
      </div>
    );
  }

  const { channel, rank } = entry;

  return (
    <div className="flex items-center gap-5">
      {/* Rank */}
      <div className="hidden sm:flex flex-col items-center">
        <span className="text-xs text-[var(--text-muted)] uppercase tracking-wider mb-1">Rank</span>
        <span className="rank-number text-5xl font-bold text-[var(--accent)]">#{rank}</span>
      </div>

      {/* Thumbnail */}
      <div className="relative">
        {channel.thumbnailUrl ? (
          <Image
            src={channel.thumbnailUrl}
            alt={channel.name}
            width={80}
            height={80}
            className="rounded-full border-2 border-[var(--accent)]/40 object-cover"
          />
        ) : (
          <div className="w-20 h-20 rounded-full bg-[var(--surface-raised)] border-2 border-[var(--surface-border)] flex items-center justify-center">
            <span className="rank-number text-2xl text-[var(--text-muted)]">
              {channel.name.charAt(0)}
            </span>
          </div>
        )}
        {/* Rank badge for mobile */}
        <div className="sm:hidden absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[var(--accent)] flex items-center justify-center">
          <span className="rank-number text-xs text-black font-bold">#{rank}</span>
        </div>
      </div>

      {/* Name & Handle */}
      <div>
        <h1 className="rank-number text-3xl sm:text-4xl font-bold text-[var(--text-primary)] leading-none">
          {channel.name.toUpperCase()}
        </h1>
        {channel.handle && (
          <p className="text-[var(--accent)] text-sm font-medium mt-1">{channel.handle}</p>
        )}
        <p className="text-xs text-[var(--text-muted)] mt-1 capitalize">
          {formatDate(rankings.date)}
        </p>
      </div>
    </div>
  );
}

async function ChannelStats({ channelId }: { channelId: string }) {
  const rankings = await fetchRankings("daily");
  const entry = rankings.rankings.find((r) => r.channel.id === channelId);

  if (!entry) return null;

  const subDelta = formatDelta(entry.growth.subscribers);
  const viewDelta = formatDelta(entry.growth.views);

  const stats = [
    {
      icon: <Users size={16} />,
      label: "Suscriptores",
      value: formatBigNumber(entry.subscribers),
      delta: subDelta,
    },
    {
      icon: <Eye size={16} />,
      label: "Vistas totales",
      value: formatBigNumber(entry.totalViews),
      delta: viewDelta,
    },
    {
      icon: <Video size={16} />,
      label: "Videos",
      value: entry.videoCount.toLocaleString("es-AR"),
      delta: null,
    },
    {
      icon: <TrendingUp size={16} />,
      label: "Rank global",
      value: `#${entry.rank}`,
      delta: null,
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="p-4 rounded-xl border border-[var(--surface-border)] bg-[var(--surface)]"
        >
          <div className="flex items-center gap-2 text-[var(--text-muted)] text-xs mb-3">
            {stat.icon}
            {stat.label}
          </div>
          <div className="stat-number text-2xl font-semibold text-[var(--text-primary)]">
            {stat.value}
          </div>
          {stat.delta && (
            <div className="mt-1">
              <GrowthBadge delta={stat.delta} size="sm" />
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

async function ChannelChartWrapper({ channelId }: { channelId: string }) {
  const history = await fetchChannelHistory(channelId, 30);

  if (!history || history.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-[var(--text-muted)] text-sm">
        Sin historial disponible todavía.
      </div>
    );
  }

  // Invertir para orden cronológico ascendente (recharts lo necesita así)
  const sorted = [...history].reverse();

  return <ChannelHistoryChart data={sorted} />;
}

async function ChannelInsight({ channelId }: { channelId: string }) {
  const rankings = await fetchRankings("daily");
  const entry = rankings.rankings.find((r) => r.channel.id === channelId);

  if (!entry?.aiInsight) return null;

  return (
    <AiInsightCard
      insightText={entry.aiInsight}
      channelName={entry.channel.name}
      defaultOpen
    />
  );
}

function ChannelHeaderSkeleton() {
  return (
    <div className="flex items-center gap-5">
      <div className="w-20 h-20 rounded-full bg-[var(--surface)] animate-pulse" />
      <div>
        <div className="h-9 w-56 bg-[var(--surface)] rounded-lg animate-pulse mb-2" />
        <div className="h-4 w-24 bg-[var(--surface)] rounded animate-pulse" />
      </div>
    </div>
  );
}
