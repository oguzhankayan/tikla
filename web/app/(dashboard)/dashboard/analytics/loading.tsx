export default function AnalyticsLoading() {
  return (
    <div>
      {/* Header skeleton */}
      <div className="sticky top-0 z-30 border-b border-white/[0.06] bg-zinc-950/80 backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between px-5 sm:px-8">
          <div className="h-5 w-24 rounded-lg bg-white/[0.06] animate-pulse" />
          <div className="flex items-center gap-2">
            <div className="h-7 w-20 rounded-lg bg-white/[0.04] animate-pulse" />
            <div className="h-7 w-32 rounded-lg bg-white/[0.04] animate-pulse" />
            <div className="h-8 w-8 rounded-full bg-white/[0.06] animate-pulse" />
          </div>
        </div>
      </div>

      <div className="p-5 sm:p-8 space-y-5">
        {/* Stat cards */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div className="h-4 w-24 rounded bg-white/[0.04] animate-pulse" />
                <div className="h-9 w-9 rounded-xl bg-white/[0.04] animate-pulse" />
              </div>
              <div className="h-8 w-20 rounded bg-white/[0.06] animate-pulse" />
              <div className="h-3 w-28 rounded bg-white/[0.03] animate-pulse" />
            </div>
          ))}
        </div>

        {/* Traffic chart */}
        <div className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-6 space-y-5">
          <div className="h-5 w-40 rounded bg-white/[0.06] animate-pulse" />
          <div className="h-48 w-full rounded-xl bg-white/[0.03] animate-pulse" />
        </div>

        {/* Two columns */}
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-6 space-y-4">
            <div className="h-5 w-32 rounded bg-white/[0.06] animate-pulse" />
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 rounded-xl bg-white/[0.03] animate-pulse" />
              ))}
            </div>
          </div>
          <div className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-6 space-y-4">
            <div className="h-5 w-32 rounded bg-white/[0.06] animate-pulse" />
            <div className="h-44 rounded-xl bg-white/[0.03] animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}
