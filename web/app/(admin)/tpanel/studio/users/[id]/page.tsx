"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import {
  IconArrowLeft,
  IconCrown,
  IconBuilding,
  IconBolt,
  IconLink,
  IconCalendar,
  IconMail,
  IconGlobe,
  IconTrash,
  IconDeviceFloppy,
  IconCheck,
  IconExternalLink,
  IconUser as UserIcon,
} from "@tabler/icons-react";
import { getImageUrl } from "@/lib/image-url";

interface UserDetail {
  id: string;
  clerkId: string;
  username: string;
  displayName: string | null;
  email: string;
  bio: string | null;
  avatarUrl: string | null;
  plan: string;
  customDomain: string | null;
  locale: string | null;
  createdAt: string;
  updatedAt: string;
}

interface UserResponse {
  user: UserDetail;
  profile: unknown;
  linkCount: number;
  subscription: {
    planId: string;
    provider: string;
    status: string;
    currentPeriodEnd: string | null;
  } | null;
}

const plans = [
  { id: "free", name: "Ücretsiz", icon: IconBolt, color: "border-zinc-600 text-zinc-300" },
  { id: "pro", name: "Pro", icon: IconCrown, color: "border-brand-500 text-brand-400" },
  { id: "business", name: "İşletme", icon: IconBuilding, color: "border-amber-500 text-amber-400" },
];

export default function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [data, setData] = useState<UserResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState("");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch(`/api/admin/users/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setData(d);
        // Map legacy "starter" to "pro"
        setSelectedPlan(d.user.plan === "starter" ? "pro" : d.user.plan);
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleSavePlan = async () => {
    if (!data || selectedPlan === data.user.plan) return;
    setSaving(true);
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plan: selectedPlan }),
    });
    if (res.ok) {
      const updated = await res.json();
      setData((prev) => prev ? { ...prev, user: updated.user } : prev);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    }
    setSaving(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
    if (res.ok) {
      window.location.href = "/tpanel/studio/users";
    }
    setDeleting(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-brand-500" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-zinc-500">Kullanıcı bulunamadı.</p>
      </div>
    );
  }

  const { user, linkCount, subscription } = data;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/tpanel/studio/users"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <IconArrowLeft className="h-4 w-4" />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold truncate">
            {user.displayName || user.username}
          </h1>
          <p className="text-xs text-zinc-500">@{user.username}</p>
        </div>
        <a
          href={`/${user.username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
        >
          <IconExternalLink className="h-3.5 w-3.5" />
          Profili Gör
        </a>
      </div>

      {/* User info card */}
      <div className="rounded-2xl border border-white/5 bg-zinc-900 p-6 mb-6">
        <div className="flex items-start gap-4">
          <div className="h-16 w-16 rounded-full bg-zinc-800 flex items-center justify-center overflow-hidden flex-shrink-0">
            {user.avatarUrl ? (
              <img src={getImageUrl(user.avatarUrl, 128)} alt="" className="h-full w-full object-cover" />
            ) : (
              <UserIcon className="h-8 w-8 text-zinc-600" />
            )}
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-center gap-2 text-sm">
                <IconMail className="h-3.5 w-3.5 text-zinc-500 flex-shrink-0" />
                <span className="text-zinc-300 truncate">{user.email}</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <IconLink className="h-3.5 w-3.5 text-zinc-500 flex-shrink-0" />
                <span className="text-zinc-300">{linkCount} link</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <IconCalendar className="h-3.5 w-3.5 text-zinc-500 flex-shrink-0" />
                <span className="text-zinc-300">
                  {new Date(user.createdAt).toLocaleDateString("tr-TR", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <IconGlobe className="h-3.5 w-3.5 text-zinc-500 flex-shrink-0" />
                <span className="text-zinc-300">
                  {user.customDomain || "Özel domain yok"}
                </span>
              </div>
            </div>
            {user.bio && (
              <p className="text-xs text-zinc-500 mt-2">{user.bio}</p>
            )}
            {subscription && (
              <div className="mt-3 rounded-lg bg-white/5 border border-white/5 p-3">
                <p className="text-xs text-zinc-400">
                  Abonelik: <span className="text-white font-medium">{subscription.provider}</span>
                  {" — "}
                  <span className="text-white">{subscription.status}</span>
                  {subscription.currentPeriodEnd && (
                    <>
                      {" — "}
                      Bitiş: {new Date(subscription.currentPeriodEnd).toLocaleDateString("tr-TR")}
                    </>
                  )}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Plan management */}
      <div className="rounded-2xl border border-white/5 bg-zinc-900 p-6 mb-6">
        <h2 className="text-sm font-semibold text-zinc-400 mb-4">Plan Yönetimi</h2>
        <div className="grid grid-cols-3 gap-3 mb-4">
          {plans.map((plan) => {
            const isSelected = selectedPlan === plan.id;
            const effectiveUserPlan = user.plan === "starter" ? "pro" : user.plan;
            const isCurrent = effectiveUserPlan === plan.id;
            return (
              <button
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id)}
                className={`relative rounded-xl border-2 p-4 text-center transition-all ${
                  isSelected
                    ? `${plan.color} bg-white/5`
                    : "border-white/5 text-zinc-500 hover:border-white/10 hover:bg-white/[0.02]"
                }`}
              >
                {isCurrent && (
                  <span className="absolute -top-2 left-1/2 -translate-x-1/2 rounded-full bg-emerald-500 px-2 py-0.5 text-[9px] font-bold text-white">
                    MEVCUT
                  </span>
                )}
                <plan.icon className={`h-5 w-5 mx-auto mb-2 ${isSelected ? "" : "text-zinc-600"}`} />
                <p className="text-xs font-semibold">{plan.name}</p>
              </button>
            );
          })}
        </div>
        <button
          onClick={handleSavePlan}
          disabled={saving || selectedPlan === user.plan}
          className="flex items-center gap-2 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
        >
          {saved ? (
            <>
              <IconCheck className="h-4 w-4" />
              Kaydedildi
            </>
          ) : saving ? (
            <>
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              Kaydediliyor...
            </>
          ) : (
            <>
              <IconDeviceFloppy className="h-4 w-4" />
              Planı Güncelle
            </>
          )}
        </button>
      </div>

      {/* Danger zone */}
      <div className="rounded-2xl border border-rose-500/20 bg-zinc-900 p-6">
        <h2 className="text-sm font-semibold text-rose-400 mb-2">Tehlikeli Bölge</h2>
        <p className="text-xs text-zinc-500 mb-4">
          Bu kullanıcıyı sildiğinde tüm verileri (linkler, profil, analitik) kalıcı olarak silinecek.
        </p>
        {!deleteConfirm ? (
          <button
            onClick={() => setDeleteConfirm(true)}
            className="flex items-center gap-2 rounded-xl bg-rose-500/10 border border-rose-500/20 px-4 py-2 text-sm font-medium text-rose-400 hover:bg-rose-500/20 transition-colors"
          >
            <IconTrash className="h-4 w-4" />
            Kullanıcıyı Sil
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-50 transition-colors"
            >
              {deleting ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
              ) : (
                <IconTrash className="h-4 w-4" />
              )}
              Evet, Kalıcı Sil
            </button>
            <button
              onClick={() => setDeleteConfirm(false)}
              className="rounded-xl bg-white/5 px-4 py-2 text-sm font-medium text-zinc-400 hover:bg-white/10 transition-colors"
            >
              İptal
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
