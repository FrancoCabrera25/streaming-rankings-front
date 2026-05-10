import { RankingsSkeleton } from "@/components/rankings/RankingsSkeleton";

export default function RankingsLoading() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Header skeleton */}
      <div className="mb-8">
        <div className="h-12 w-48 bg-[var(--surface)] rounded-lg animate-pulse mb-3" />
        <div className="h-4 w-64 bg-[var(--surface)] rounded animate-pulse" />
      </div>

      {/* Period selector skeleton */}
      <div className="flex gap-2 mb-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-10 w-28 bg-[var(--surface)] rounded-xl animate-pulse" />
        ))}
      </div>

      <RankingsSkeleton count={10} />
    </div>
  );
}
