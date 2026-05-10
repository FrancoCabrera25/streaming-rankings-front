"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { Sparkles, ChevronDown } from "lucide-react";

interface AiInsightCardProps {
  insightText: string;
  channelName: string;
  defaultOpen?: boolean;
  compact?: boolean;
}

/**
 * AiInsightCard — muestra el análisis generado por Gemini AI.
 *
 * Props:
 *  - insightText: texto del análisis
 *  - channelName: nombre del canal (para accesibilidad)
 *  - defaultOpen: si el accordion empieza abierto
 *  - compact: modo compacto (sin header grande, para dentro del RankingCard)
 */
export function AiInsightCard({
  insightText,
  channelName,
  defaultOpen = false,
  compact = false,
}: AiInsightCardProps) {
  const [open, setOpen] = useState(defaultOpen);

  if (compact) {
    // Versión inline para el acordeón del RankingCard (ya expandido)
    return (
      <div
        className="flex gap-3"
        role="region"
        aria-label={`Análisis de IA para ${channelName}`}
      >
        <div className="flex-shrink-0 mt-0.5">
          <div className="w-6 h-6 rounded-md bg-[var(--accent)]/10 border border-[var(--accent)]/20 flex items-center justify-center">
            <Sparkles size={12} className="text-[var(--accent)]" />
          </div>
        </div>
        <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{insightText}</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-2xl border transition-all duration-200",
        open
          ? "border-[var(--accent)]/30 bg-[var(--accent)]/5"
          : "border-[var(--surface-border)] bg-[var(--surface)]"
      )}
      role="region"
      aria-label={`Análisis de IA para ${channelName}`}
    >
      {/* Header */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="w-full flex items-center gap-3 p-4 text-left"
      >
        <div
          className={cn(
            "w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 transition-colors",
            open
              ? "bg-[var(--accent)]/15 border border-[var(--accent)]/30"
              : "bg-[var(--surface-raised)] border border-[var(--surface-border)]"
          )}
        >
          <Sparkles
            size={15}
            className={cn(
              "transition-colors",
              open ? "text-[var(--accent)]" : "text-[var(--text-muted)]"
            )}
          />
        </div>

        <div className="flex-1 min-w-0">
          <p
            className={cn(
              "text-sm font-semibold transition-colors",
              open ? "text-[var(--accent)]" : "text-[var(--text-primary)]"
            )}
          >
            Análisis de IA
          </p>
          {!open && (
            <p className="text-xs text-[var(--text-muted)] truncate mt-0.5">
              {insightText.slice(0, 80)}...
            </p>
          )}
        </div>

        <ChevronDown
          size={16}
          className={cn(
            "flex-shrink-0 transition-all duration-200 text-[var(--text-muted)]",
            open && "rotate-180 text-[var(--accent)]"
          )}
          aria-hidden="true"
        />
      </button>

      {/* Body */}
      {open && (
        <div className="px-4 pb-4 border-t border-[var(--accent)]/10 pt-4 animate-expand">
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{insightText}</p>
          <p className="text-xs text-[var(--text-muted)] mt-3 flex items-center gap-1">
            <Sparkles size={10} className="text-[var(--accent)]" />
            Generado por Gemini 2.5 Flash
          </p>
        </div>
      )}
    </div>
  );
}
