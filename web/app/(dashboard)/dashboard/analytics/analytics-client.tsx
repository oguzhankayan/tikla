"use client";

import { useRouter, usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  IconClock,
  IconDownload,
  IconDeviceMobile,
  IconDeviceDesktop,
  IconDeviceTablet,
  IconGlobe,
  IconChevronDown,
  IconStack2,
} from "@tabler/icons-react";
import { useState, useRef, useEffect } from "react";
import { Header } from "@/components/dashboard/header";
import { cn } from "@/lib/utils";

// SVG Area Chart for Traffic Overview — uses real daily data from Tinybird
function TrafficAreaChart({
  dailyData,
}: {
  dailyData: { date: string; views: number; visitors: number }[];
}) {
  const W = 800;
  const H = 220;
  const PAD = { top: 20, right: 20, bottom: 40, left: 45 };
  const innerW = W - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const numDays = dailyData.length || 1;
  const viewPoints = dailyData.map((d) => d.views);
  const visitorPoints = dailyData.map((d) => d.visitors);

  const maxVal = Math.max(...viewPoints, ...visitorPoints, 1);

  const xPos = (i: number) => PAD.left + (i / Math.max(numDays - 1, 1)) * innerW;
  const yPos = (v: number) => PAD.top + innerH - (v / maxVal) * innerH;

  const toSmoothPath = (pts: number[]) => {
    if (pts.length < 2) return pts.map((v, i) => `${i === 0 ? "M" : "L"} ${xPos(i)} ${yPos(v)}`).join(" ");
    let d = `M ${xPos(0)} ${yPos(pts[0])}`;
    for (let i = 1; i < pts.length; i++) {
      const x0 = xPos(i - 1), y0 = yPos(pts[i - 1]);
      const x1 = xPos(i), y1 = yPos(pts[i]);
      const cpx = (x0 + x1) / 2;
      d += ` C ${cpx} ${y0}, ${cpx} ${y1}, ${x1} ${y1}`;
    }
    return d;
  };

  const toSmoothArea = (pts: number[]) =>
    `${toSmoothPath(pts)} L ${xPos(pts.length - 1)} ${PAD.top + innerH} L ${PAD.left} ${PAD.top + innerH} Z`;

  // Show max ~10 labels to avoid crowding
  const labelStep = numDays <= 10 ? 1 : Math.ceil(numDays / 8);

  if (dailyData.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-40 gap-1">
        <p className="text-lg">📊</p>
        <p className="text-sm text-zinc-400">Henüz veri yok</p>
        <p className="text-xs text-zinc-600">Profilini paylaş, veriler burada görünsün</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: "320px" }}>
        <defs>
          <linearGradient id="viewGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6c47ff" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#6c47ff" stopOpacity="0.02" />
          </linearGradient>
          <linearGradient id="visitorGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        {/* Grid */}
        {[0.25, 0.5, 0.75, 1].map((pct) => (
          <line key={pct} x1={PAD.left} x2={W - PAD.right} y1={PAD.top + innerH * (1 - pct)} y2={PAD.top + innerH * (1 - pct)} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
        ))}

        {/* Y axis labels */}
        {[0, 0.5, 1].map((pct) => (
          <text key={pct} x={PAD.left - 8} y={PAD.top + innerH * (1 - pct) + 4} fill="rgba(255,255,255,0.25)" fontSize="10" fontFamily="monospace" textAnchor="end">
            {Math.round(maxVal * pct)}
          </text>
        ))}

        {/* Areas */}
        <path d={toSmoothArea(viewPoints)} fill="url(#viewGrad)" />
        <path d={toSmoothArea(visitorPoints)} fill="url(#visitorGrad)" />

        {/* Lines */}
        <path d={toSmoothPath(viewPoints)} fill="none" stroke="#6c47ff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d={toSmoothPath(visitorPoints)} fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

        {/* Dots */}
        {viewPoints.map((v, i) => (
          <circle key={`v-${i}`} cx={xPos(i)} cy={yPos(v)} r="3" fill="#6c47ff" stroke="#09090b" strokeWidth="1.5" />
        ))}
        {visitorPoints.map((v, i) => (
          <circle key={`u-${i}`} cx={xPos(i)} cy={yPos(v)} r="2.5" fill="#10b981" stroke="#09090b" strokeWidth="1.5" />
        ))}

        {/* X axis labels */}
        {dailyData.map((d, i) => {
          if (i % labelStep !== 0 && i !== numDays - 1) return null;
          const dt = new Date(d.date);
          const label = `${dt.toLocaleString("tr", { month: "short" })} ${dt.getDate()}`;
          return (
            <text key={d.date} x={xPos(i)} y={H - 8} fill="rgba(255,255,255,0.25)" fontSize="10" textAnchor="middle">
              {label}
            </text>
          );
        })}
      </svg>
      <div className="flex items-center justify-center gap-6 mt-3">
        <span className="flex items-center gap-2 text-xs text-zinc-400">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-500" />
          Profil Ziyaretleri
        </span>
        <span className="flex items-center gap-2 text-xs text-zinc-400">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          Tekil Ziyaretçi
        </span>
      </div>
    </div>
  );
}


const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

interface PageInfo {
  id: string;
  title: string;
  slug: string;
  isMain: boolean;
}

interface AnalyticsProps {
  stats: {
    pageViews: number;
    linkClicks: number;
    clickRate: number;
    uniqueVisitors: number;
  };
  topLinks: { name: string; clicks: number; percentage: number }[];
  countryBreakdown: Record<string, number>;
  referrerBreakdown: Record<string, number>;
  deviceBreakdown: { mobile: number; desktop: number; tablet: number };
  dailyData: { date: string; views: number; visitors: number }[];
  pages: PageInfo[];
  selectedPageId: string;
  days: number;
  maxDays: number;
  userPlan: string;
}

const DATE_RANGE_OPTIONS: { days: number; label: string; minPlan?: string }[] = [
  { days: 7, label: "Son 7 gün" },
  { days: 14, label: "Son 14 gün" },
  { days: 30, label: "Son 30 gün", minPlan: "pro" },
  { days: 90, label: "Son 90 gün", minPlan: "pro" },
  { days: 365, label: "Son 1 yıl", minPlan: "business" },
];

const PLAN_ORDER: Record<string, number> = { free: 0, pro: 1, business: 2 };

const PLAN_LABELS: Record<string, string> = { pro: "Pro", business: "İşletme" };

function DateRangeSelector({ days, maxDays, userPlan }: { days: number; maxDays: number; userPlan: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const currentLabel = DATE_RANGE_OPTIONS.find((o) => o.days === days)?.label ?? `Son ${days} gün`;

  const handleSelect = (d: number) => {
    setOpen(false);
    const url = new URL(window.location.href);
    if (d === 7) {
      url.searchParams.delete("days");
    } else {
      url.searchParams.set("days", String(d));
    }
    router.push(`${pathname}?${url.searchParams.toString()}`);
  };

  const userPlanLevel = PLAN_ORDER[userPlan] ?? 0;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg border border-white/6 bg-white/4 px-3 py-1.5 text-xs text-zinc-400 hover:bg-white/6 transition-colors"
      >
        <IconClock className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
        <span>{currentLabel}</span>
        <IconChevronDown className={cn("h-3 w-3 text-zinc-500 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 z-50 min-w-[180px] rounded-xl border border-white/6 bg-zinc-900 shadow-2xl shadow-black/40 overflow-hidden py-1">
          {DATE_RANGE_OPTIONS.map((option) => {
            const requiredLevel = PLAN_ORDER[option.minPlan ?? "free"] ?? 0;
            const locked = requiredLevel > userPlanLevel;

            return (
              <button
                key={option.days}
                onClick={() => !locked && handleSelect(option.days)}
                disabled={locked}
                className={cn(
                  "flex w-full items-center justify-between px-4 py-2 text-left text-sm transition-colors",
                  days === option.days ? "text-brand-400" : locked ? "text-zinc-600 cursor-not-allowed" : "text-zinc-300 hover:bg-white/4"
                )}
              >
                <span>{option.label}</span>
                {locked && option.minPlan && (
                  <span className="rounded px-1.5 py-0.5 text-[10px] font-semibold bg-brand-500/20 text-brand-400">
                    {PLAN_LABELS[option.minPlan] ?? option.minPlan}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PageSelector({ pages, selectedPageId }: { pages: PageInfo[]; selectedPageId: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const selectedLabel =
    selectedPageId === "all"
      ? "Tüm Sayfalar"
      : pages.find((p) => p.id === selectedPageId)?.title ?? "Tüm Sayfalar";

  const handleSelect = (pageId: string) => {
    setOpen(false);
    const params = pageId === "all" ? "" : `?page=${pageId}`;
    router.push(`${pathname}${params}`);
  };

  if (pages.length <= 1) return null;

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg border border-white/6 bg-white/4 px-3 py-1.5 text-xs text-zinc-400 hover:bg-white/6 transition-colors"
      >
        <IconStack2 className="h-3.5 w-3.5 text-zinc-500" />
        <span className="max-w-[120px] truncate">{selectedLabel}</span>
        <IconChevronDown className={cn("h-3 w-3 text-zinc-500 transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 z-50 min-w-[200px] rounded-xl border border-white/6 bg-zinc-900 shadow-2xl shadow-black/40 overflow-hidden">
          <button
            onClick={() => handleSelect("all")}
            className={cn(
              "flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-white/4",
              selectedPageId === "all" ? "text-brand-400" : "text-zinc-300"
            )}
          >
            <IconGlobe className="h-4 w-4 shrink-0" />
            <span>Tüm Sayfalar</span>
          </button>

          <div className="h-px bg-white/6" />

          {pages.map((page) => (
            <button
              key={page.id}
              onClick={() => handleSelect(page.id)}
              className={cn(
                "flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors hover:bg-white/4",
                selectedPageId === page.id ? "text-brand-400" : "text-zinc-300"
              )}
            >
              <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded bg-white/6 text-[10px] font-bold text-zinc-500">
                {page.title.charAt(0).toUpperCase()}
              </span>
              <span className="truncate">{page.title}</span>
              {page.isMain && (
                <span className="ml-auto text-[10px] text-zinc-600">Ana</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function AnalyticsClient({
  stats,
  topLinks,
  countryBreakdown,
  referrerBreakdown,
  deviceBreakdown,
  dailyData,
  pages,
  selectedPageId,
  days,
  maxDays,
  userPlan,
}: AnalyticsProps) {
  const handleCsvExport = () => {
    const rows: string[][] = [
      ["Metrik", "Değer"],
      ["Tekil Ziyaretçi", String(stats.uniqueVisitors)],
      ["Bağlantı Tıklamaları", String(stats.linkClicks)],
      ["Toplam Etkileşim", String(stats.uniqueVisitors + stats.linkClicks)],
      [],
      ["En Çok Tıklanan Linkler", ""],
      ["Link Adı", "Tıklama", "%"],
      ...topLinks.map((l) => [l.name, String(l.clicks), String(l.percentage) + "%"]),
      [],
      ["Cihaz Dağılımı", ""],
      ["Mobil", String(deviceBreakdown.mobile)],
      ["Masaüstü", String(deviceBreakdown.desktop)],
      ["Tablet", String(deviceBreakdown.tablet)],
      [],
      ["Ülke Dağılımı", ""],
      ...Object.entries(countryBreakdown).sort(([, a], [, b]) => b - a).slice(0, 10).map(([c, n]) => [c, String(n)]),
      [],
      ["Trafik Kaynakları", ""],
      ...Object.entries(referrerBreakdown).sort(([, a], [, b]) => b - a).slice(0, 10).map(([r, n]) => [r, String(n)]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `analitik-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const clickRate = stats.uniqueVisitors > 0 ? ((stats.linkClicks / stats.uniqueVisitors) * 100).toFixed(1) : "0";

  return (
    <div>
      <Header title="Analitik">
        <PageSelector pages={pages} selectedPageId={selectedPageId} />
        <button
          onClick={handleCsvExport}
          className="flex items-center gap-2 rounded-lg border border-white/6 bg-white/4 px-3 py-1.5 text-xs text-zinc-400 hover:bg-white/6 transition-colors"
        >
          <IconDownload className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
          <span className="hidden sm:inline">CSV</span>
        </button>
        <DateRangeSelector days={days} maxDays={maxDays} userPlan={userPlan} />
      </Header>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-5xl"
      >
        {/* ─── Hero: Two big numbers ─── */}
        <motion.div variants={item} className="flex flex-col sm:flex-row gap-6 sm:gap-12">
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Ziyaretçi</p>
            <p className="text-4xl sm:text-5xl font-bold text-white tabular-nums">{stats.uniqueVisitors.toLocaleString()}</p>
            <p className="text-xs text-zinc-600 mt-1">{stats.pageViews.toLocaleString()} sayfa görüntüleme</p>
          </div>
          <div>
            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Tıklama</p>
            <p className="text-4xl sm:text-5xl font-bold text-white tabular-nums">{stats.linkClicks.toLocaleString()}</p>
            <p className="text-xs text-zinc-600 mt-1">%{clickRate} tıklama oranı</p>
          </div>
        </motion.div>

        {/* ─── Chart: Real daily data ─── */}
        <motion.div variants={item} className="rounded-2xl border border-white/6 bg-zinc-900/80 p-5 sm:p-6">
          <TrafficAreaChart dailyData={dailyData} />
        </motion.div>

        {/* ─── Details: 2-column grid ─── */}
        <motion.div variants={item} className="grid gap-5 lg:grid-cols-2">
          {/* Top Links */}
          <div className="rounded-2xl border border-white/6 bg-zinc-900/80 p-5">
            <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">En çok tıklanan</h2>
            {topLinks.length === 0 ? (
              <p className="text-sm text-zinc-600 py-6 text-center">Bağlantı tıklaması henüz yok</p>
            ) : (
              <div className="space-y-2">
                {topLinks.map((link, i) => (
                  <div key={link.name} className="flex items-center gap-3 py-1.5">
                    <span className="text-xs font-bold text-zinc-600 w-5 tabular-nums">{i + 1}</span>
                    <span className="text-sm text-zinc-300 truncate flex-1">{link.name}</span>
                    <div className="w-16 h-1.5 rounded-full bg-zinc-800 overflow-hidden shrink-0">
                      <div className="h-full rounded-full bg-brand-500" style={{ width: `${link.percentage}%` }} />
                    </div>
                    <span className="text-sm font-semibold text-white tabular-nums w-10 text-right">{link.clicks}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Countries */}
          <div className="rounded-2xl border border-white/6 bg-zinc-900/80 p-5">
            <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">Ülkeler</h2>
            {Object.keys(countryBreakdown).length === 0 ? (
              <p className="text-sm text-zinc-600 py-6 text-center">Henüz veri yok</p>
            ) : (
              <div className="space-y-2">
                {Object.entries(countryBreakdown)
                  .sort(([, a], [, b]) => b - a)
                  .slice(0, 6)
                  .map(([code, count]) => {
                    const total = Object.values(countryBreakdown).reduce((a, b) => a + b, 0);
                    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                    return (
                      <div key={code} className="flex items-center gap-3 py-1.5">
                        <span className="text-xs font-bold text-white w-6 text-center">{code.toUpperCase()}</span>
                        <div className="flex-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.6 }}
                            className="h-full rounded-full bg-brand-500"
                          />
                        </div>
                        <span className="text-xs text-zinc-500 w-8 text-right">%{pct}</span>
                        <span className="text-sm font-semibold text-white tabular-nums w-10 text-right">{count}</span>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </motion.div>

        {/* ─── Device + Referrer ─── */}
        <motion.div variants={item} className="grid gap-5 lg:grid-cols-2">
          {/* Devices */}
          <div className="rounded-2xl border border-white/6 bg-zinc-900/80 p-5">
            <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">Cihazlar</h2>
            {(() => {
              const total = deviceBreakdown.mobile + deviceBreakdown.desktop + deviceBreakdown.tablet;
              if (total === 0) return <p className="text-sm text-zinc-600 py-6 text-center">Henüz veri yok</p>;
              const devices = [
                { label: "Mobil", value: deviceBreakdown.mobile, icon: <IconDeviceMobile className="h-3.5 w-3.5" /> },
                { label: "Masaüstü", value: deviceBreakdown.desktop, icon: <IconDeviceDesktop className="h-3.5 w-3.5" /> },
                { label: "Tablet", value: deviceBreakdown.tablet, icon: <IconDeviceTablet className="h-3.5 w-3.5" /> },
              ];
              return (
                <div className="space-y-3">
                  {devices.map((d) => {
                    const pct = total > 0 ? Math.round((d.value / total) * 100) : 0;
                    return (
                      <div key={d.label} className="flex items-center gap-3">
                        <span className="text-zinc-500 w-5">{d.icon}</span>
                        <span className="text-sm text-zinc-300 w-16">{d.label}</span>
                        <div className="flex-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                          <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.6 }} className="h-full rounded-full bg-brand-500" />
                        </div>
                        <span className="text-xs text-zinc-500 w-8 text-right">%{pct}</span>
                        <span className="text-sm font-semibold text-white tabular-nums w-10 text-right">{d.value}</span>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>

          {/* Referrers */}
          <div className="rounded-2xl border border-white/6 bg-zinc-900/80 p-5">
            <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">Trafik kaynakları</h2>
            {Object.keys(referrerBreakdown).length === 0 ? (
              <p className="text-sm text-zinc-600 py-6 text-center">Henüz veri yok</p>
            ) : (
              <div className="space-y-2">
                {Object.entries(referrerBreakdown)
                  .sort(([, a], [, b]) => b - a)
                  .slice(0, 6)
                  .map(([ref, count]) => {
                    const total = Object.values(referrerBreakdown).reduce((a, b) => a + b, 0);
                    const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                    const label = ref === "direct" ? "Doğrudan" : ref.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];
                    return (
                      <div key={ref} className="flex items-center gap-3 py-1.5">
                        <span className="text-xs text-zinc-400 w-28 truncate">{label}</span>
                        <div className="flex-1 h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                          <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.5 }} className="h-full rounded-full bg-brand-500" />
                        </div>
                        <span className="text-xs text-zinc-500 w-8 text-right">%{pct}</span>
                        <span className="text-sm font-semibold text-white tabular-nums w-10 text-right">{count}</span>
                      </div>
                    );
                  })}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
