"use client";

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="text-3xl font-bold tracking-tight">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-600 to-brand-400">
            Tıkla
          </span>
        </div>
        <div className="rounded-2xl border border-white/10 bg-zinc-900 p-8 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-white">
            Bir şeyler ters gitti
          </h2>
          <p className="text-sm text-zinc-400">
            Panel yüklenirken beklenmeyen bir sorun oluştu. Birkaç saniye bekleyip tekrar deneyebilirsin.
          </p>
          {error.digest && (
            <p className="text-xs text-zinc-500 font-mono">
              Digest: {error.digest}
            </p>
          )}
          <div className="flex gap-3 justify-center">
            <button
              onClick={reset}
              className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition-colors"
            >
              Tekrar Dene
            </button>
            <a
              href="/dashboard/my-tiklam"
              className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-zinc-800 px-6 py-2.5 text-sm font-medium text-zinc-300 hover:bg-zinc-700 transition-colors"
            >
              Ana Sayfaya Dön
            </a>
          </div>
        </div>
        <p className="text-xs text-zinc-500">
          Sorun devam ederse{" "}
          <a href="/dashboard/help" className="text-brand-400 hover:underline">destek ekibimize</a>{" "}
          ulaşabilirsin.
        </p>
      </div>
    </div>
  );
}
