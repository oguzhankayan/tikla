export default function DashboardLoading() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Header skeleton */}
      <div className="sticky top-0 z-30 border-b border-white/[0.06] bg-zinc-950/80 backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="h-5 w-28 rounded-lg bg-white/[0.06] animate-pulse" />
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden sm:block h-8 w-52 rounded-lg bg-white/[0.04] animate-pulse" />
            <div className="h-8 w-8 rounded-full bg-white/[0.06] animate-pulse" />
          </div>
        </div>
      </div>

      {/* Content skeleton */}
      <div className="p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Title */}
        <div className="space-y-2">
          <div className="h-7 w-48 rounded-lg bg-white/[0.06] animate-pulse" />
          <div className="h-4 w-64 rounded-lg bg-white/[0.04] animate-pulse" />
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="rounded-xl border border-white/[0.06] bg-zinc-900/80 p-4 space-y-3">
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-lg bg-white/[0.06] animate-pulse" />
                <div className="h-3 w-14 rounded bg-white/[0.04] animate-pulse" />
              </div>
              <div className="h-6 w-12 rounded bg-white/[0.06] animate-pulse" />
            </div>
          ))}
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 overflow-hidden">
              <div className="h-48 bg-white/[0.03] animate-pulse" />
              <div className="p-4 space-y-3">
                <div className="h-4 w-32 rounded bg-white/[0.06] animate-pulse" />
                <div className="h-3 w-24 rounded bg-white/[0.04] animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
