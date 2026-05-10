"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";

export default function RankingsError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-24 flex flex-col items-center text-center gap-6">
      <div className="p-4 rounded-full bg-red-500/10">
        <AlertTriangle size={32} className="text-red-400" />
      </div>
      <div>
        <h2 className="text-xl font-semibold text-[var(--text-primary)] mb-2">
          Error al cargar el ranking
        </h2>
        <p className="text-[var(--text-secondary)] text-sm max-w-md">
          No se pudo conectar con el backend. Asegurate de que esté corriendo en{" "}
          <code className="text-[var(--accent)]">localhost:3000</code> o configurá la
          variable <code className="text-[var(--accent)]">NEXT_PUBLIC_API_URL</code>.
        </p>
        {error.message && (
          <p className="mt-3 text-xs text-[var(--text-muted)] font-mono bg-[var(--surface)] px-3 py-2 rounded-lg">
            {error.message}
          </p>
        )}
      </div>
      <button
        onClick={reset}
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--surface-border)] text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors font-medium text-sm"
      >
        <RefreshCw size={15} />
        Reintentar
      </button>
    </div>
  );
}
