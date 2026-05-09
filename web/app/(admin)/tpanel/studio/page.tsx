"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  IconUsers,
  IconLink,
  IconPointer,
  IconCrown,
  IconBuilding,
  IconBolt,
  IconArrowRight,
  IconShield,
  IconSearch,
  IconMessageCircle,
  IconFileText,
  IconCreditCard,
} from "@tabler/icons-react";

interface Stats {
  totalUsers: number;
  totalLinks: number;
  totalClicks: number;
  planDistribution: { plan: string; count: number }[];
  recentUsers: {
    id: string;
    username: string;
    displayName: string | null;
    email: string;
    plan: string;
    createdAt: string;
  }[];
}

const planIcons: Record<string, React.ElementType> = {
  free: IconBolt,
  starter: IconCrown,
  pro: IconCrown,
  business: IconBuilding,
};

const planColors: Record<string, string> = {
  free: "text-zinc-400",
  starter: "text-brand-400",
  pro: "text-brand-400",
  business: "text-amber-400",
};

const planBgColors: Record<string, string> = {
  free: "bg-zinc-400/10",
  starter: "bg-brand-400/10",
  pro: "bg-brand-400/10",
  business: "bg-amber-400/10",
};

const planDisplayNames: Record<string, string> = {
  free: "Ücretsiz",
  starter: "Pro",
  pro: "Pro",
  business: "İşletme",
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then(setStats)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-brand-500" />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-zinc-500">Veriler yüklenemedi.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600">
            <IconShield className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Yönetim Paneli</h1>
            <p className="text-xs text-zinc-500">Tıkla Admin</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/tpanel/studio/iyzico"
            className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-white/10 transition-colors"
          >
            <IconCreditCard className="h-4 w-4" />
            iyzico
          </Link>
          <Link
            href="/tpanel/studio/blog"
            className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-white/10 transition-colors"
          >
            <IconFileText className="h-4 w-4" />
            Blog
          </Link>
          <Link
            href="/tpanel/studio/support"
            className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-white/10 transition-colors"
          >
            <IconMessageCircle className="h-4 w-4" />
            Destek
          </Link>
          <Link
            href="/tpanel/studio/users"
            className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-white/10 transition-colors"
          >
            <IconSearch className="h-4 w-4" />
            Kullanıcılar
          </Link>
          <Link
            href="/dashboard/my-tiklam"
            className="rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-white/10 transition-colors"
          >
            Dashboard
          </Link>
        </div>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="rounded-2xl border border-white/5 bg-zinc-900 p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10">
              <IconUsers className="h-5 w-5 text-blue-400" />
            </div>
            <span className="text-sm text-zinc-500">Toplam Kullanıcı</span>
          </div>
          <p className="text-3xl font-bold">{stats.totalUsers.toLocaleString()}</p>
        </div>

        <div className="rounded-2xl border border-white/5 bg-zinc-900 p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/10">
              <IconLink className="h-5 w-5 text-brand-400" />
            </div>
            <span className="text-sm text-zinc-500">Toplam Link</span>
          </div>
          <p className="text-3xl font-bold">{stats.totalLinks.toLocaleString()}</p>
        </div>

        <div className="rounded-2xl border border-white/5 bg-zinc-900 p-6">
          <div className="flex items-center gap-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10">
              <IconPointer className="h-5 w-5 text-emerald-400" />
            </div>
            <span className="text-sm text-zinc-500">Toplam Tıklama</span>
          </div>
          <p className="text-3xl font-bold">{stats.totalClicks.toLocaleString()}</p>
        </div>
      </div>

      {/* Plan distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">
        <div className="rounded-2xl border border-white/5 bg-zinc-900 p-6">
          <h2 className="text-sm font-semibold text-zinc-400 mb-4">Plan Dağılımı</h2>
          <div className="space-y-3">
            {stats.planDistribution.map((item) => {
              const Icon = planIcons[item.plan] || IconBolt;
              const percentage = stats.totalUsers > 0
                ? Math.round((item.count / stats.totalUsers) * 100)
                : 0;
              return (
                <div key={item.plan} className="flex items-center gap-3">
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${planBgColors[item.plan]}`}>
                    <Icon className={`h-4 w-4 ${planColors[item.plan]}`} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium">{planDisplayNames[item.plan] || item.plan}</span>
                      <span className="text-xs text-zinc-500">{item.count} ({percentage}%)</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent users */}
        <div className="rounded-2xl border border-white/5 bg-zinc-900 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-zinc-400">Son Kayıtlar</h2>
            <Link
              href="/tpanel/studio/users"
              className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1"
            >
              Tümünü Gör <IconArrowRight className="h-3 w-3" />
            </Link>
          </div>
          <div className="space-y-2">
            {stats.recentUsers.map((user) => {
              const Icon = planIcons[user.plan] || IconBolt;
              return (
                <Link
                  key={user.id}
                  href={`/tpanel/studio/users/${user.id}`}
                  className="flex items-center gap-3 rounded-xl p-2.5 hover:bg-white/5 transition-colors"
                >
                  <div className="h-8 w-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400">
                    {(user.displayName || user.username).charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {user.displayName || user.username}
                    </p>
                    <p className="text-xs text-zinc-500 truncate">@{user.username}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Icon className={`h-3.5 w-3.5 ${planColors[user.plan]}`} />
                    <span className="text-xs text-zinc-600">
                      {new Date(user.createdAt).toLocaleDateString("tr-TR")}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
