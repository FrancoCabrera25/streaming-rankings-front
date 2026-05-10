export default function ChannelLoading() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="h-4 w-32 bg-[var(--surface)] rounded animate-pulse mb-8" />

      {/* Header */}
      <div className="flex items-center gap-5">
        <div className="w-20 h-20 rounded-full bg-[var(--surface)] animate-pulse" />
        <div>
          <div className="h-9 w-56 bg-[var(--surface)] rounded-lg animate-pulse mb-2" />
          <div className="h-4 w-24 bg-[var(--surface)] rounded animate-pulse" />
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-24 bg-[var(--surface)] rounded-xl animate-pulse" />
        ))}
      </div>

      {/* Chart */}
      <div className="h-80 bg-[var(--surface)] rounded-2xl animate-pulse mt-8" />

      {/* Insight */}
      <div className="h-32 bg-[var(--surface)] rounded-2xl animate-pulse mt-6" />
    </div>
  );
}
