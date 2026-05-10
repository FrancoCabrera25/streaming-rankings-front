interface RankingsSkeletonProps {
  count?: number;
}

export function RankingsSkeleton({ count = 5 }: RankingsSkeletonProps) {
  return (
    <div className="flex flex-col gap-3" aria-busy="true" aria-label="Cargando rankings">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-[var(--surface-border)] bg-[var(--surface)] p-4 flex items-center gap-4"
          style={{ animationDelay: `${i * 40}ms` }}
        >
          {/* Rank placeholder */}
          <div className="w-12 h-12 rounded-xl bg-[var(--surface-raised)] animate-pulse flex-shrink-0" />

          {/* Thumbnail */}
          <div className="w-11 h-11 rounded-full bg-[var(--surface-raised)] animate-pulse flex-shrink-0" />

          {/* Name */}
          <div className="flex-1 min-w-0">
            <div
              className="h-4 bg-[var(--surface-raised)] rounded animate-pulse mb-2"
              style={{ width: `${55 + (i % 3) * 15}%` }}
            />
            <div className="h-3 w-24 bg-[var(--surface-raised)] rounded animate-pulse" />
          </div>

          {/* Metrics */}
          <div className="hidden sm:flex items-center gap-6">
            {[1, 2].map((j) => (
              <div key={j} className="text-right">
                <div className="h-3 w-16 bg-[var(--surface-raised)] rounded animate-pulse mb-1.5" />
                <div className="h-5 w-20 bg-[var(--surface-raised)] rounded animate-pulse" />
              </div>
            ))}
          </div>

          {/* Toggle icon */}
          <div className="w-8 h-8 rounded-lg bg-[var(--surface-raised)] animate-pulse flex-shrink-0" />
        </div>
      ))}
    </div>
  );
}
