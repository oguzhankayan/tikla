export default function BillingLoading() {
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
        {/* Plan card skeleton */}
        <div className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="h-5 w-28 rounded bg-white/[0.06] animate-pulse" />
            <div className="h-7 w-20 rounded-lg bg-white/[0.04] animate-pulse" />
          </div>
          <div className="h-8 w-24 rounded bg-white/[0.06] animate-pulse" />
          <div className="h-3 w-48 rounded bg-white/[0.03] animate-pulse" />
        </div>

        {/* Usage / invoice skeleton */}
        <div className="rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-6 space-y-3">
          <div className="h-5 w-36 rounded bg-white/[0.06] animate-pulse" />
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-10 w-full rounded-xl bg-white/[0.03] animate-pulse" />
          ))}
        </div>
      </div>
    </div>
  );
}
