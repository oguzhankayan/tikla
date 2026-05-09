"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 px-4">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="text-3xl font-bold tracking-tight">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-brand-600 to-brand-400">
            Tıkla
          </span>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm space-y-4">
          <h2 className="text-lg font-semibold text-zinc-900">
            Sayfa yüklenemedi
          </h2>
          <p className="text-sm text-zinc-500">
            Beklenmedik bir sorun oluştu. Sayfayı yenilemeyi dene.
          </p>
          {error.digest && (
            <p className="text-xs text-zinc-400 font-mono">
              Error: {error.digest}
            </p>
          )}
          <button
            onClick={reset}
            className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition-colors"
          >
            Tekrar Dene
          </button>
        </div>
      </div>
    </div>
  );
}
