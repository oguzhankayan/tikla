export default function MessagesLoading() {
  return (
    <div>
      {/* Header skeleton */}
      <div className="sticky top-0 z-30 border-b border-white/[0.06] bg-zinc-950/80 backdrop-blur-xl">
        <div className="flex h-14 items-center justify-between px-5 sm:px-8">
          <div className="h-5 w-24 rounded-lg bg-white/[0.06] animate-pulse" />
          <div className="h-8 w-8 rounded-full bg-white/[0.06] animate-pulse" />
        </div>
      </div>

      <div className="p-5 sm:p-8 space-y-4">
        {/* Message list skeleton */}
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex items-start gap-3 rounded-2xl border border-white/[0.06] bg-zinc-900/80 p-4">
            <div className="h-10 w-10 shrink-0 rounded-full bg-white/[0.06] animate-pulse" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-32 rounded bg-white/[0.06] animate-pulse" />
              <div className="h-3 w-full rounded bg-white/[0.03] animate-pulse" />
              <div className="h-3 w-2/3 rounded bg-white/[0.03] animate-pulse" />
            </div>
            <div className="h-3 w-12 rounded bg-white/[0.04] animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  );
}
