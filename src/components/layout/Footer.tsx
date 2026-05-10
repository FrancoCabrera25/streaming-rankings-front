import { BarChart2, Github } from "lucide-react";

export function Footer() {
  return (
    <footer
      className="border-t border-[var(--surface-border)] bg-[var(--bg-subtle)] mt-auto"
      role="contentinfo"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-[var(--accent)]/10 border border-[var(--accent)]/30 flex items-center justify-center">
            <BarChart2 size={14} className="text-[var(--accent)]" />
          </div>
          <span className="rank-number font-bold text-[var(--text-secondary)]">
            STREAMING RANKINGS<span className="text-[var(--accent)]">.</span>AR
          </span>
        </div>

        <p className="text-xs text-[var(--text-muted)] text-center">
          Datos recopilados diariamente desde YouTube Data API v3.
          Análisis generado por Gemini AI.
        </p>
{/* 
        <div className="flex items-center gap-3 text-xs text-[var(--text-muted)]">
          <span>Backend: NestJS + Prisma</span>
          <span aria-hidden="true">·</span>
          <span>Frontend: Next.js 15 + React 19</span>
        </div> */}
      </div>
    </footer>
  );
}
