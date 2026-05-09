"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconSearch,
  IconExternalLink,
  IconLink,
  IconCrown,
  IconTrendingUp,
  IconUsers,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { authFetch } from "@/lib/utils/auth-fetch";
import { getImageUrl } from "@/lib/image-url";

interface SearchResult {
  id: string;
  username: string;
  displayName: string | null;
  bio: string | null;
  avatarUrl: string | null;
  plan: string;
  linkCount: number;
}

export function SearchClient() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.trim().length < 2) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await authFetch(`/api/search?q=${encodeURIComponent(query.trim())}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.results);
        }
      } catch {
        // ignore
      } finally {
        setIsLoading(false);
        setHasSearched(true);
      }
    }, 400);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  const planBadge = (plan: string) => {
    if (plan === "free") return null;
    const labels: Record<string, string> = {
      starter: "Pro",
      pro: "Pro",
      business: "İşletme",
    };
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-brand-500/10 border border-brand-500/20 px-2 py-0.5 text-[10px] font-semibold text-brand-400">
        <IconCrown className="h-2.5 w-2.5" />
        {labels[plan] || plan}
      </span>
    );
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-6">
      {/* IconSearch input */}
      <div className="relative">
        <IconSearch className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          placeholder="Kullanıcı adı, isim veya biyografi ile ara..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
          className="w-full rounded-2xl border border-white/[0.06] bg-white/5 py-4 pl-12 pr-4 text-base text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-colors"
        />
        {isLoading && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-zinc-600 border-t-brand-500" />
          </div>
        )}
      </div>

      {/* Results */}
      <AnimatePresence mode="wait">
        {!hasSearched && query.length < 2 ? (
          <motion.div
            key="empty"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center py-16"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-800/50 border border-white/[0.04] mx-auto mb-4">
              <IconUsers className="h-8 w-8 text-zinc-500" />
            </div>
            <h2 className="text-lg font-semibold text-white mb-2">Profilleri Keşfet</h2>
            <p className="text-sm text-zinc-500 max-w-sm mx-auto">
              Kullanıcı adı, isim veya biyografi ile arama yaparak diğer Tıkla profillerini keşfedebilirsiniz.
            </p>
          </motion.div>
        ) : hasSearched && results.length === 0 && !isLoading ? (
          <motion.div
            key="no-results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center py-16"
          >
            <IconSearch className="mx-auto h-10 w-10 text-zinc-600 mb-3" />
            <p className="text-sm font-medium text-zinc-400">
              &quot;{query}&quot; ile eşleşen profil bulunamadı.
            </p>
            <p className="text-xs text-zinc-600 mt-1">
              Farklı anahtar kelimelerle deneyin.
            </p>
          </motion.div>
        ) : (
          <motion.div
            key="results"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-2"
          >
            {hasSearched && (
              <p className="text-xs text-zinc-500 px-1">
                {results.length} sonuç bulundu
              </p>
            )}
            {results.map((user, i) => (
              <motion.a
                key={user.id}
                href={`/${user.username}`}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-4 rounded-2xl border border-white/[0.04] bg-zinc-900/80 p-4 hover:bg-zinc-800/70 hover:border-white/[0.06] transition-all group"
              >
                {/* Avatar */}
                <div className="h-12 w-12 shrink-0 rounded-full overflow-hidden bg-zinc-700">
                  {user.avatarUrl ? (
                    <img
                      src={getImageUrl(user.avatarUrl, 64)}
                      alt={user.username}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex items-center justify-center text-lg font-bold text-zinc-400">
                      {(user.displayName || user.username).charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-white truncate">
                      {user.displayName || user.username}
                    </span>
                    {planBadge(user.plan)}
                  </div>
                  <p className="text-xs text-zinc-500 truncate">@{user.username}</p>
                  {user.bio && (
                    <p className="text-xs text-zinc-400 mt-0.5 line-clamp-1">{user.bio}</p>
                  )}
                </div>

                {/* Stats & link */}
                <div className="flex items-center gap-3 shrink-0">
                  <div className="hidden sm:flex items-center gap-1 text-xs text-zinc-500">
                    <IconLink className="h-3.5 w-3.5" />
                    {user.linkCount}
                  </div>
                  <IconExternalLink className="h-4 w-4 text-zinc-600 group-hover:text-brand-400 transition-colors" />
                </div>
              </motion.a>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
