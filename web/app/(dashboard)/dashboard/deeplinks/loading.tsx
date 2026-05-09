export default function DeeplinksLoading() {
  return (
    <div>
      {/* Header skeleton */}
      <div className="sticky top-0 z-30 border-b border-white/[0.06] bg-zinc-950/80 backdrop-blur-xl">
        <div className="flex h-14 items-center justify-between px-5 sm:px-8">
          <div className="h-5 w-24 rounded-lg bg-white/[0.06] animate-pulse" />
          <div className="h-8 w-8 rounded-full bg-white/[0.06] animate-pulse" />
        </div>
      </div>

      <div className="p-5 sm:p-8 space-y-5">
        {/* Table header skeleton */}
        <div className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 overflow-hidden">
          <div className="flex items-center gap-4 border-b border-white/[0.06] px-5 py-3">
            <div className="h-3 w-32 rounded bg-white/[0.06] animate-pulse" />
            <div className="h-3 w-24 rounded bg-white/[0.06] animate-pulse" />
            <div className="h-3 w-20 rounded bg-white/[0.06] animate-pulse" />
          </div>
          {/* Table rows */}
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex items-center gap-4 border-b border-white/[0.04] px-5 py-4">
              <div className="h-4 w-48 rounded bg-white/[0.04] animate-pulse" />
              <div className="h-4 w-32 rounded bg-white/[0.03] animate-pulse" />
              <div className="h-4 w-16 rounded bg-white/[0.03] animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
