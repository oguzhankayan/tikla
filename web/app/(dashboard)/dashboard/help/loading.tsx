export default function HelpLoading() {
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
        {/* Search bar skeleton */}
        <div className="h-11 w-full rounded-xl bg-white/[0.04] animate-pulse" />

        {/* Topic cards skeleton */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-5 space-y-3">
              <div className="h-9 w-9 rounded-xl bg-white/[0.04] animate-pulse" />
              <div className="h-4 w-28 rounded bg-white/[0.06] animate-pulse" />
              <div className="h-3 w-full rounded bg-white/[0.03] animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
