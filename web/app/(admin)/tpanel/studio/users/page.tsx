"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  IconSearch,
  IconUsers,
  IconCrown,
  IconBuilding,
  IconBolt,
  IconChevronLeft,
  IconChevronRight,
  IconArrowLeft,
  IconExternalLink,
  IconPointer,
  IconArrowsSort,
} from "@tabler/icons-react";
import { getImageUrl } from "@/lib/image-url";

interface UserRow {
  id: string;
  clerkId: string;
  username: string;
  displayName: string | null;
  email: string;
  avatarUrl: string | null;
  plan: string;
  createdAt: string;
  totalClicks: number;
}

interface UsersResponse {
  users: UserRow[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const planIcons: Record<string, React.ElementType> = {
  free: IconBolt,
  starter: IconCrown,
  pro: IconCrown,
  business: IconBuilding,
};

const planColors: Record<string, string> = {
  free: "text-zinc-400 bg-zinc-400/10",
  starter: "text-brand-400 bg-brand-400/10",
  pro: "text-brand-400 bg-brand-400/10",
  business: "text-amber-400 bg-amber-400/10",
};

const planDisplayNames: Record<string, string> = {
  free: "Ücretsiz",
  starter: "Pro",
  pro: "Pro",
  business: "İşletme",
};

export default function AdminUsersPage() {
  const [data, setData] = useState<UsersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [planFilter, setPlanFilter] = useState("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("createdAt");

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (planFilter) params.set("plan", planFilter);
    params.set("page", String(page));
    params.set("limit", "25");
    params.set("sort", sortBy);

    const res = await fetch(`/api/admin/users?${params}`);
    if (res.ok) {
      setData(await res.json());
    }
    setLoading(false);
  }, [query, planFilter, page, sortBy]);

  useEffect(() => {
    const timer = setTimeout(fetchUsers, query ? 400 : 0);
    return () => clearTimeout(timer);
  }, [fetchUsers]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <Link
          href="/tpanel/studio"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <IconArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold">Kullanıcılar</h1>
          <p className="text-xs text-zinc-500">
            {data ? `${data.total} kullanıcı` : "Yükleniyor..."}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <IconSearch className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Kullanıcı adı, isim veya e-posta ara..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-white/10 bg-zinc-900 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-zinc-600 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500/30 transition-colors"
          />
        </div>
        <div className="flex gap-1.5">
          {["", "free", "pro", "business"].map((plan) => (
            <button
              key={plan}
              onClick={() => {
                setPlanFilter(plan);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                planFilter === plan
                  ? "bg-brand-600 text-white"
                  : "bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white"
              }`}
            >
              {plan === "" ? "Tümü" : planDisplayNames[plan] || plan}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/5 bg-zinc-900 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-zinc-700 border-t-brand-500" />
          </div>
        ) : !data || data.users.length === 0 ? (
          <div className="text-center py-20">
            <IconUsers className="mx-auto h-8 w-8 text-zinc-600 mb-2" />
            <p className="text-sm text-zinc-500">Kullanıcı bulunamadı.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/5 text-left">
                    <th className="px-4 py-3 text-xs font-medium text-zinc-500">Kullanıcı</th>
                    <th className="px-4 py-3 text-xs font-medium text-zinc-500">E-posta</th>
                    <th className="px-4 py-3 text-xs font-medium text-zinc-500">Plan</th>
                    <th className="px-4 py-3 text-xs font-medium text-zinc-500">
                      <button
                        onClick={() => {
                          setSortBy(sortBy === "clicks" ? "createdAt" : "clicks");
                          setPage(1);
                        }}
                        className={`inline-flex items-center gap-1 transition-colors hover:text-white ${sortBy === "clicks" ? "text-brand-400" : ""}`}
                      >
                        Tıklama
                        <IconArrowsSort className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-4 py-3 text-xs font-medium text-zinc-500">Kayıt Tarihi</th>
                    <th className="px-4 py-3 text-xs font-medium text-zinc-500"></th>
                  </tr>
                </thead>
                <tbody>
                  {data.users.map((user) => {
                    const Icon = planIcons[user.plan] || IconBolt;
                    return (
                      <tr
                        key={user.id}
                        className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center overflow-hidden flex-shrink-0">
                              {user.avatarUrl ? (
                                <img src={getImageUrl(user.avatarUrl, 64)} alt="" className="h-full w-full object-cover" />
                              ) : (
                                <span className="text-xs font-bold text-zinc-500">
                                  {(user.displayName || user.username).charAt(0).toUpperCase()}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-medium truncate">
                                {user.displayName || user.username}
                              </p>
                              <p className="text-xs text-zinc-500 truncate">@{user.username}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs text-zinc-400">{user.email}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${planColors[user.plan]}`}>
                            <Icon className="h-3 w-3" />
                            {(planDisplayNames[user.plan] || user.plan).toUpperCase()}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <IconPointer className="h-3 w-3 text-zinc-600" />
                            <span className={`text-xs font-medium tabular-nums ${user.totalClicks > 0 ? "text-zinc-300" : "text-zinc-600"}`}>
                              {user.totalClicks.toLocaleString("tr-TR")}
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="text-xs text-zinc-500">
                            {new Date(user.createdAt).toLocaleDateString("tr-TR")}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-1.5">
                            <Link
                              href={`/tpanel/studio/users/${user.id}`}
                              className="rounded-lg p-1.5 text-zinc-500 hover:text-white hover:bg-white/10 transition-colors"
                              title="Detay"
                            >
                              <IconExternalLink className="h-3.5 w-3.5" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {data.totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-white/5 px-4 py-3">
                <p className="text-xs text-zinc-500">
                  Sayfa {data.page} / {data.totalPages}
                </p>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="rounded-lg p-1.5 text-zinc-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                  >
                    <IconChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                    disabled={page >= data.totalPages}
                    className="rounded-lg p-1.5 text-zinc-400 hover:text-white hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
                  >
                    <IconChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
