"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { cn, formatBigNumber, formatDelta, getRankStyle } from "@/lib/utils";
import { GrowthBadge } from "./GrowthBadge";
import { AiInsightCard } from "@/components/channels/AiInsightCard";
import { Users, Eye, ChevronDown } from "lucide-react";
import type { RankingEntry, Period } from "@/lib/types";

interface RankingCardProps {
  entry: RankingEntry;
  period: Period;
}

/**
 * RankingCard — componente principal del ranking.
 *
 * Es Client Component porque maneja el estado local de expansión
 * del AI insight (toggle accordion).
 *
 * Diseño:
 *  - Rank badge (dorado/plata/bronce para top 3)
 *  - Thumbnail del canal
 *  - Nombre + handle
 *  - Métricas: suscriptores, vistas
 *  - Badges de crecimiento
 *  - Accordion de AI insight
 */
export function RankingCard({ entry, period }: RankingCardProps) {
  const [insightOpen, setInsightOpen] = useState(false);
  const rankStyle = getRankStyle(entry.rank);
  const subDelta = formatDelta(entry.growth.subscribers);
  const viewDelta = formatDelta(entry.growth.views);
  const hasInsight = Boolean(entry.aiInsight);

  return (
    <article
      className={cn(
        "rounded-2xl border transition-all duration-200 overflow-hidden",
        "bg-[var(--surface)] border-[var(--surface-border)]",
        "hover:border-[var(--accent)]/40 hover:bg-[var(--surface-raised)]",
        entry.rank === 1 && "border-amber-400/30 hover:border-amber-400/60"
      )}
      aria-label={`#${entry.rank} ${entry.channel.name}`}
    >
      {/* Main row */}
      <div className="flex items-center gap-3 sm:gap-4 p-4">
        {/* Rank */}
        <div
          className={cn(
            "flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center",
            rankStyle.bg
          )}
          aria-label={`Posición ${entry.rank}`}
        >
          <span
            className={cn("rank-number text-lg sm:text-xl font-bold", rankStyle.text)}
            aria-hidden="true"
          >
            {entry.rank}
          </span>
        </div>

        {/* Channel link */}
        <Link
          href={`/channels/${entry.channel.id}`}
          className="flex items-center gap-3 flex-1 min-w-0 group"
          aria-label={`Ver detalle de ${entry.channel.name}`}
        >
          {/* Thumbnail */}
          <div className="flex-shrink-0 relative">
            {entry.channel.thumbnailUrl ? (
              <Image
                src={entry.channel.thumbnailUrl}
                alt={`${entry.channel.name} avatar`}
                width={44}
                height={44}
                className="rounded-full object-cover w-10 h-10 sm:w-11 sm:h-11 border border-[var(--surface-border)] group-hover:border-[var(--accent)]/40 transition-colors"
              />
            ) : (
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[var(--surface-raised)] border border-[var(--surface-border)] flex items-center justify-center">
                <span className="rank-number text-base text-[var(--text-muted)]">
                  {entry.channel.name.charAt(0)}
                </span>
              </div>
            )}
            {/* Top 1 glow */}
            {entry.rank === 1 && (
              <div className="absolute inset-0 rounded-full border-2 border-amber-400/60 animate-pulse-subtle" aria-hidden="true" />
            )}
          </div>

          {/* Name + Handle */}
          <div className="min-w-0">
            <p className="font-semibold text-[var(--text-primary)] truncate text-sm sm:text-base group-hover:text-[var(--accent)] transition-colors leading-tight">
              {entry.channel.name}
            </p>
            {entry.channel.handle && (
              <p className="text-xs text-[var(--text-muted)] truncate">{entry.channel.handle}</p>
            )}
          </div>
        </Link>

        {/* Metrics */}
        <div className="flex items-center gap-4 sm:gap-6 flex-shrink-0">
          {/* Subscribers */}
          <div className="text-right hidden xs:block">
            <div className="flex items-center gap-1.5 justify-end text-[var(--text-muted)] text-xs mb-0.5">
              <Users size={10} aria-hidden="true" />
              <span className="hidden sm:inline">Subs</span>
            </div>
            <p
              className="stat-number text-sm sm:text-base font-semibold text-[var(--text-primary)]"
              aria-label={`${entry.subscribers} suscriptores`}
            >
              {formatBigNumber(entry.subscribers)}
            </p>
            <GrowthBadge delta={subDelta} size="sm" label="Crecimiento de suscriptores" />
          </div>

          {/* Views — solo en desktop */}
          <div className="text-right hidden md:block">
            <div className="flex items-center gap-1.5 justify-end text-[var(--text-muted)] text-xs mb-0.5">
              <Eye size={10} aria-hidden="true" />
              <span>Vistas</span>
            </div>
            <p className="stat-number text-sm font-semibold text-[var(--text-primary)]">
              {formatBigNumber(entry.totalViews)}
            </p>
            <GrowthBadge delta={viewDelta} size="sm" label="Crecimiento de vistas" />
          </div>

          {/* Insight toggle */}
          {hasInsight && (
            <button
              onClick={() => setInsightOpen((o) => !o)}
              aria-expanded={insightOpen}
              aria-label={insightOpen ? "Cerrar análisis de IA" : "Ver análisis de IA"}
              className={cn(
                "flex-shrink-0 w-8 h-8 rounded-lg border flex items-center justify-center transition-all",
                insightOpen
                  ? "bg-[var(--accent)]/10 border-[var(--accent)]/30 text-[var(--accent)]"
                  : "border-[var(--surface-border)] text-[var(--text-muted)] hover:border-[var(--accent)]/30 hover:text-[var(--accent)]"
              )}
            >
              <ChevronDown
                size={14}
                className={cn("transition-transform duration-200", insightOpen && "rotate-180")}
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      </div>

      {/* Mobile metrics row */}
      <div className="xs:hidden flex items-center gap-3 px-4 pb-3 border-t border-[var(--surface-border)] pt-3">
        <div className="flex-1">
          <div className="flex items-center gap-1 text-[var(--text-muted)] text-xs mb-1">
            <Users size={9} />
            Subs
          </div>
          <p className="stat-number text-sm font-semibold text-[var(--text-primary)]">
            {formatBigNumber(entry.subscribers)}
          </p>
          <GrowthBadge delta={subDelta} size="sm" />
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-1 text-[var(--text-muted)] text-xs mb-1">
            <Eye size={9} />
            Vistas
          </div>
          <p className="stat-number text-sm font-semibold text-[var(--text-primary)]">
            {formatBigNumber(entry.totalViews)}
          </p>
          <GrowthBadge delta={viewDelta} size="sm" />
        </div>
      </div>

      {/* AI Insight accordion */}
      {hasInsight && insightOpen && (
        <div className="px-4 pb-4 border-t border-[var(--surface-border)] pt-4 animate-expand">
          <AiInsightCard
            insightText={entry.aiInsight!}
            channelName={entry.channel.name}
            defaultOpen
            compact
          />
        </div>
      )}
    </article>
  );
}
