"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import {
  IconArrowRight,
  IconCheck,
  IconStar,
  IconChevronLeft,
  IconChevronRight,
  IconBolt,
  IconLink,
  IconChartBar,
  IconQrcode,
  IconGlobe,
  IconUsers,
  IconDeviceMobile,
  IconPointer,
  IconTrendingUp,
  IconEye,
  IconStack2,
  IconPlus,
} from "@tabler/icons-react";
import { useState, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getPlatformById } from "@/lib/platforms";
import { PLATFORM_TABLER_ICONS } from "@/lib/tabler-platform-icons";
import { ClaimLinkInput } from "./claim-link-input";

/* ─── Animation variants ─── */
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.1, ease: "easeOut" as const },
  }),
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};
/* ═══════════════════════════════════════════════════════════════
   FEATURES TIMELINE
   Vertical line in the middle, alternating left/right cards
   ═══════════════════════════════════════════════════════════════ */

interface TimelineItem {
  title: string;
  description: string;
  cta: string;
  ctaHref: string;
  side: "left" | "right";
  content: React.ReactNode;
  transparentCard?: boolean;
}

function TimelineCard({ item, index }: { item: TimelineItem; index: number }) {
  const isLeft = item.side === "left";

  return (
    <motion.div
      initial={{ opacity: 0, x: isLeft ? -40 : 40 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.6, delay: index * 0.1, ease: [0.16, 1, 0.3, 1] }}
      className="relative grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-6 lg:gap-12"
    >
      {/* Left content */}
      <div className={cn(
        "flex items-center",
        isLeft ? "lg:order-1 lg:justify-end" : "lg:order-3 lg:justify-start"
      )}>
        <div className={cn(
          "w-full max-w-md rounded-2xl p-6 transition-all duration-300",
          item.transparentCard
            ? ""
            : "border border-zinc-100 bg-white shadow-lg shadow-zinc-100/50 hover:shadow-xl hover:border-brand-100 hover:-translate-y-1",
        )}>
          {item.content}
        </div>
      </div>

      {/* Center dot on timeline */}
      <div className="hidden lg:flex lg:order-2 flex-col items-center justify-center">
        <div className="h-4 w-4 rounded-full bg-brand-600 border-4 border-white shadow-md ring-2 ring-brand-100" />
      </div>

      {/* Right text */}
      <div className={cn(
        "flex flex-col justify-center",
        isLeft ? "lg:order-3" : "lg:order-1"
      )}>
        <h3 className="text-xl font-bold text-zinc-900 lg:text-2xl">{item.title}</h3>
        <p className="mt-2 text-sm text-zinc-500 leading-relaxed max-w-sm">{item.description}</p>
        <Link
          href={item.ctaHref}
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 transition-colors w-fit group/link"
        >
          {item.cta}
          <IconArrowRight className="h-4 w-4 group-hover/link:translate-x-0.5 transition-transform" />
        </Link>
      </div>
    </motion.div>
  );
}

function FeaturesTimeline() {
  const items: TimelineItem[] = [
    {
      title: "Mükemmel Link in Bio",
      description: "Tek link, sonsuz olanak. Tıkla seni benzersiz yapan her şeyi stil ve verimlilikle bir araya getirir.",
      cta: "Link in Bio'mu oluştur",
      ctaHref: "/sign-up",
      side: "left",
      transparentCard: true,
      content: (
        <div className="flex justify-center">
          <Image
            src="/marketing/phone-mockup.png"
            alt="Tıkla profil sayfası önizleme"
            width={220}
            height={377}
            className="mx-auto w-[220px] h-auto drop-shadow-2xl"
            loading="lazy"
            sizes="220px"
          />
        </div>
      ),
    },
    {
      title: "Dönüşüm sağlayan deep link'ler.",
      description: "Sosyal platformlarındaki kullanıcı kayıplarını durdur ve kullanıcıları engelleyen uygulama içi tarayıcıları atla.",
      cta: "Deep link'imi oluştur",
      ctaHref: "/sign-up",
      side: "right",
      content: (
        <div className="flex flex-col items-center gap-4 py-4">
          {/* Deep link flow diagram - coded, no image needed */}
          <div className="flex items-center gap-3">
            {["youtube", "spotify", "instagram"].map((id) => {
              const p = getPlatformById(id);
              return p ? (
                <div key={id} className="h-9 w-9 rounded-lg flex items-center justify-center border" style={{ backgroundColor: p.color + "10", borderColor: p.color + "20" }}>
                  {PLATFORM_TABLER_ICONS[id] ? (() => {
                    const TIcon = PLATFORM_TABLER_ICONS[id];
                    return <TIcon size={18} stroke={1.5} color={p.color} />;
                  })() : (
                    <img src={p.iconUrl} alt={p.name} className="h-4.5 w-4.5" />
                  )}
                </div>
              ) : null;
            })}
          </div>
          {/* Lines down */}
          <div className="flex items-center gap-3">
            <div className="w-px h-6 bg-zinc-200" />
            <div className="w-px h-6 bg-zinc-200" />
            <div className="w-px h-6 bg-zinc-200" />
          </div>
          {/* Center Tıkla node */}
          <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-brand-200 bg-brand-50">
            <IconBolt className="h-6 w-6 text-brand-600" />
          </div>
          {/* Lines down */}
          <svg width="120" height="40" viewBox="0 0 120 40" fill="none" className="text-brand-300">
            <path d="M60 0 L20 40" stroke="currentColor" strokeWidth="1.5" />
            <path d="M60 0 L60 40" stroke="currentColor" strokeWidth="1.5" />
            <path d="M60 0 L100 40" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          {/* Bottom icons */}
          <div className="flex items-center gap-6">
            <div className="h-8 w-8 rounded-full bg-zinc-100 flex items-center justify-center">
              <IconUsers className="h-4 w-4 text-zinc-400" />
            </div>
            <div className="h-8 w-8 rounded-full bg-zinc-100 flex items-center justify-center">
              <IconDeviceMobile className="h-4 w-4 text-zinc-400" />
            </div>
            <div className="h-8 w-8 rounded-full bg-zinc-100 flex items-center justify-center">
              <IconEye className="h-4 w-4 text-zinc-400" />
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Birden fazla sayfa, tek panel.",
      description: "Ana sayfanın yanına 3'e kadar ek sayfa oluştur. Her biri tikla.to/istedigin-url formatında. Portfolyo, mağaza, etkinlik... her şey için ayrı sayfa.",
      cta: "Sayfalarımı oluştur",
      ctaHref: "/sign-up",
      side: "left",
      content: (
        <div className="flex flex-col items-center gap-3 py-4">
          {/* Multi-page visual */}
          <div className="flex items-center gap-3">
            {[
              { name: "Ana Sayfa", url: "tikla.to/sen", active: true },
              { name: "Portfolyo", url: "tikla.to/portfolyom", active: true },
              { name: "Mağaza", url: "tikla.to/magaza", active: false },
            ].map((page, i) => (
              <div
                key={page.name}
                className={cn(
                  "rounded-xl border p-3 text-center min-w-[100px] transition-all",
                  page.active
                    ? "border-brand-200 bg-brand-50 shadow-sm"
                    : "border-zinc-200 bg-zinc-50 border-dashed"
                )}
              >
                <div className={cn(
                  "h-8 w-8 rounded-lg mx-auto mb-1.5 flex items-center justify-center",
                  page.active ? "bg-brand-100" : "bg-zinc-100"
                )}>
                  {i === 0 ? <IconGlobe className="h-4 w-4 text-brand-600" /> :
                   i === 1 ? <IconStack2 className="h-4 w-4 text-brand-600" /> :
                   <IconPlus className="h-4 w-4 text-zinc-400" />}
                </div>
                <p className="text-[10px] font-semibold text-zinc-700">{page.name}</p>
                <p className="text-[8px] text-zinc-400 mt-0.5">{page.url}</p>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: "İnsanların taramak isteyeceği QR Kodlar",
      description: "Tıkla URL'ini kendinle değiştir, ziyaretçilerin senin dünyanda kalsın.",
      cta: "QR Kodumu oluştur",
      ctaHref: "/sign-up",
      side: "right",
      transparentCard: true,
      content: (
        <div className="flex items-center gap-6 py-2">
          {/* QR Code visual */}
          <div className="relative flex-shrink-0">
            <div className="absolute -inset-3 border-2 border-dashed border-brand-200 rounded-xl" />
            <Image
              src="/marketing/qr-sample.png"
              alt="Tıkla QR Kod örneği"
              width={140}
              height={140}
              className="relative h-[140px] w-[140px] rounded-lg"
              loading="lazy"
              sizes="140px"
            />
          </div>
          <div>
            <h4 className="text-sm font-bold text-zinc-900">QR Kodlar</h4>
            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">
              Özelleştirilebilir QR kodlar ile fiziksel dünyadan dijitale köprü kur.
            </p>
          </div>
        </div>
      ),
    },
  ];

  return (
    <section className="py-24 sm:py-32 overflow-hidden">
      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <h2 className="font-display text-3xl font-bold text-zinc-900 sm:text-4xl lg:text-5xl">
            Seni farklı yapan her şey,{" "}
            <span className="text-brand-600">tek linkte.</span>
          </h2>
          <p className="mt-4 mx-auto max-w-lg text-base text-zinc-500 leading-relaxed">
            Deep link, çoklu sayfa, QR kod ve daha fazlası — hepsi tek panelden.
          </p>
        </motion.div>

        {/* Vertical timeline line */}
        <div className="hidden lg:block absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-zinc-200 to-transparent -translate-x-1/2" />

        {/* Timeline items */}
        <div className="space-y-16 lg:space-y-24">
          {items.map((item, i) => (
            <TimelineCard key={item.title} item={item} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ANALYTICS SHOWCASE
   Interactive-looking analytics area inspired by taap.it
   ═══════════════════════════════════════════════════════════════ */
const chartDataPoints = [
  { x: 0, y: 140, label: "01/23", clicks: "8.2B" },
  { x: 50, y: 135, label: "03/23", clicks: "10.5B" },
  { x: 100, y: 130, label: "05/23", clicks: "12.1B" },
  { x: 150, y: 125, label: "07/23", clicks: "14.8B" },
  { x: 200, y: 120, label: "09/23", clicks: "16.3B" },
  { x: 250, y: 115, label: "11/23", clicks: "18.7B" },
  { x: 300, y: 110, label: "01/24", clicks: "22.4B" },
  { x: 350, y: 100, label: "03/24", clicks: "26.1B" },
  { x: 400, y: 85, label: "05/24", clicks: "31.5B" },
  { x: 450, y: 70, label: "07/24", clicks: "35.8B" },
  { x: 500, y: 45, label: "09/24", clicks: "39.2B" },
  { x: 550, y: 35, label: "11/24", clicks: "42B" },
];

function InteractiveChart() {
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);
  const [isChartHovered, setIsChartHovered] = useState(false);

  const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget;
    const rect = svg.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * 600;
    let closest = 0;
    let minDist = Infinity;
    chartDataPoints.forEach((p, i) => {
      const dist = Math.abs(mouseX - p.x);
      if (dist < minDist) { minDist = dist; closest = i; }
    });
    setHoveredPoint(closest);
  }, []);

  const activePoint = hoveredPoint !== null ? chartDataPoints[hoveredPoint] : chartDataPoints[chartDataPoints.length - 1];
  const showTooltip = isChartHovered && hoveredPoint !== null;

  return (
    <div className="relative h-[180px] w-full">
      <svg
        viewBox="0 0 600 160"
        className="w-full h-full cursor-crosshair"
        preserveAspectRatio="none"
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsChartHovered(true)}
        onMouseLeave={() => { setIsChartHovered(false); setHoveredPoint(null); }}
      >
        {/* Grid lines */}
        {[0, 40, 80, 120].map((y) => (
          <line key={y} x1="0" y1={y} x2="600" y2={y} stroke="#f4f4f5" strokeWidth="1" />
        ))}
        {/* Area fill */}
        <motion.path
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
          d="M0,140 L50,135 L100,130 L150,125 L200,120 L250,115 L300,110 L350,100 L400,85 L450,70 L500,45 L550,35 L600,20 L600,160 L0,160 Z"
          fill="url(#chartGradient)"
        />
        {/* Line */}
        <motion.path
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          d="M0,140 L50,135 L100,130 L150,125 L200,120 L250,115 L300,110 L350,100 L400,85 L450,70 L500,45 L550,35 L600,20"
          fill="none"
          stroke="#10b981"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        {/* Hover vertical line */}
        {showTooltip && (
          <line
            x1={activePoint.x}
            y1={0}
            x2={activePoint.x}
            y2={160}
            stroke="#10b981"
            strokeWidth="1"
            strokeDasharray="4 4"
            opacity={0.5}
          />
        )}
        {/* Active dot */}
        <circle
          cx={activePoint.x}
          cy={activePoint.y}
          r="5"
          fill="#10b981"
          stroke="white"
          strokeWidth="2"
          className="transition-all duration-150"
        />
        <defs>
          <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10b981" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>

      {/* Tooltip */}
      <AnimatePresence>
        {showTooltip ? (
          <motion.div
            key="hover-tooltip"
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.15 }}
            className="absolute rounded-lg border border-zinc-200 bg-white px-3 py-2 shadow-lg pointer-events-none z-10"
            style={{
              left: `${(activePoint.x / 600) * 100}%`,
              top: `${(activePoint.y / 160) * 100 - 25}%`,
              transform: activePoint.x > 400 ? "translateX(-100%)" : "translateX(-50%)",
            }}
          >
            <p className="text-[10px] text-zinc-400">{activePoint.label}</p>
            <p className="text-sm font-bold text-zinc-900">{activePoint.clicks} <span className="text-xs font-normal text-zinc-400">tıklama</span></p>
          </motion.div>
        ) : (
          <motion.div
            key="default-tooltip"
            initial={{ opacity: 0, y: 5 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 1.5 }}
            className="absolute right-[10%] top-[15%] rounded-lg border border-zinc-200 bg-white px-3 py-2 shadow-lg pointer-events-none"
          >
            <p className="text-[10px] text-zinc-400">10/24</p>
            <p className="text-sm font-bold text-zinc-900">42B <span className="text-xs font-normal text-zinc-400">tıklama</span></p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AnalyticsSection() {
  return (
    <section className="py-24 sm:py-32 bg-gradient-to-b from-white via-zinc-50/50 to-white">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 30 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="rounded-2xl border border-zinc-200/80 bg-white p-8 sm:p-12 shadow-2xl shadow-zinc-200/40"
        >
          {/* Label */}
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider">
              Analitik
            </span>
            <h2 className="mt-5 font-display text-2xl font-bold text-zinc-900 sm:text-3xl lg:text-4xl">
              İstatistiklerini gerçek zamanlı takip et
            </h2>
            <p className="mt-3 text-base text-zinc-500 max-w-lg mx-auto leading-relaxed">
              Link oluşturmak harika. Ama kimin tıkladığını, nereden ve neden tıkladığını bilmek daha da iyi.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[200px_1fr] gap-6">
            {/* Left stat cards */}
            <div className="flex flex-row lg:flex-col gap-4">
              <div className="flex-1 rounded-2xl bg-zinc-50 p-5">
                <div className="h-10 w-10 rounded-xl bg-brand-50 flex items-center justify-center mb-3">
                  <IconLink className="h-5 w-5 text-brand-600" />
                </div>
                <p className="text-2xl font-bold text-zinc-900">25</p>
                <p className="text-xs text-brand-500 font-medium mt-1">Toplam link</p>
              </div>
              <div className="flex-1 rounded-2xl bg-zinc-50 p-5">
                <div className="h-10 w-10 rounded-xl bg-emerald-50 flex items-center justify-center mb-3">
                  <IconPointer className="h-5 w-5 text-emerald-600" />
                </div>
                <p className="text-2xl font-bold text-zinc-900">242K</p>
                <p className="text-xs text-emerald-500 font-medium mt-1">Toplam tıklama</p>
              </div>
            </div>

            {/* Right chart area */}
            <div className="rounded-2xl border border-zinc-100 bg-zinc-50/50 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-xs text-zinc-400 font-medium">Son tıklamalar</p>
                  <p className="text-lg font-bold text-zinc-900 mt-0.5">
                    Toplamda <span className="text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg">242,000</span> tıklama
                  </p>
                </div>
                {/* Time filters */}
                <div className="hidden sm:flex items-center gap-1">
                  {["Tümü", "1Y", "3A", "1A", "1H", "1G"].map((f, i) => (
                    <button
                      key={f}
                      className={cn(
                        "rounded-lg px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500",
                        i === 0 ? "bg-zinc-900 text-white" : "text-zinc-400 hover:text-zinc-600"
                      )}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* SVG Chart - Interactive */}
              <InteractiveChart />

              {/* X-axis labels */}
              <div className="flex justify-between mt-2 px-1">
                {["01/23", "03/23", "05/23", "07/23", "09/23", "11/23", "01/24", "03/24", "05/24", "07/24", "09/24", "11/24"].map((d) => (
                  <span key={d} className="text-[9px] text-zinc-300 hidden sm:block">{d}</span>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ADVANTAGES BENTO GRID
   Different sized cards showing platform benefits
   ═══════════════════════════════════════════════════════════════ */
function AdvantagesSection() {
  return (
    <section className="py-24 sm:py-32 bg-zinc-50/80">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider">
            Avantajlar
          </span>
          <h2 className="mt-5 font-display text-3xl font-bold text-zinc-900 sm:text-4xl lg:text-5xl">
            Herkesin Tıkla&apos;yı seçmek için{" "}
            <span className="text-brand-600">bir nedeni var</span>
          </h2>
          <p className="mt-4 mx-auto max-w-lg text-base text-zinc-500 leading-relaxed">
            Tek bir platform, sınırsız olanak.
          </p>
        </motion.div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Card 1: All links in one place */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm hover:shadow-lg hover:border-brand-100 transition-all duration-300 sm:row-span-2"
          >
            <h3 className="text-lg font-bold text-zinc-900 mb-2">Tüm linklerin, tek yerde.</h3>
            <img
              src="/marketing/profile-preview.png"
              alt="Tıkla profil önizleme"
              className="mt-4 w-full rounded-xl shadow-sm"
              loading="lazy"
            />
          </motion.div>

          {/* Card 2: x3 conversion — dark standout card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1, type: "spring", stiffness: 200, damping: 20 }}
            className="rounded-2xl bg-zinc-900 p-8 shadow-xl flex flex-col items-center justify-center text-center"
          >
            <p className="text-5xl font-black text-white">x3</p>
            <p className="text-sm text-zinc-400 mt-2 font-medium">ortalama<br />dönüşüm oranı</p>
          </motion.div>

          {/* Card 3: 50+ compatible apps */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl bg-zinc-50 p-6 transition-all duration-300"
          >
            <h3 className="text-sm font-bold text-zinc-900">Kullanıcı kaybına elveda</h3>
            <p className="text-xs text-zinc-400 mt-1">50&apos;den fazla uyumlu uygulama</p>
            <div className="mt-4 grid grid-cols-5 gap-2">
              {["youtube", "tiktok", "instagram", "x", "spotify", "twitch", "telegram", "whatsapp", "discord", "facebook"].map((id) => {
                const p = getPlatformById(id);
                if (!p) return null;
                const isLight = id === "x" || id === "threads" || id === "tidal" || id === "notion" || id === "steam";
                return (
                  <div key={id} className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: isLight ? "#00000012" : p.color + "15" }}>
                    {PLATFORM_TABLER_ICONS[id] ? (() => {
                      const TIcon = PLATFORM_TABLER_ICONS[id];
                      return <TIcon size={20} stroke={1.5} color={isLight ? "#000000" : p.color} />;
                    })() : (
                      <img src={p.iconUrl} alt={p.name} className="h-5 w-5" />
                    )}
                  </div>
                );
              })}
            </div>
          </motion.div>

          {/* Card 4: Reach more users — spans 2 cols */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.15 }}
            className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm hover:shadow-lg hover:border-brand-100 transition-all duration-300 text-center sm:col-span-2 lg:col-span-2"
          >
            <div className="flex items-center justify-center gap-4 mb-4">
              <div className="h-12 w-12 rounded-xl bg-emerald-50 flex items-center justify-center">
                <IconGlobe className="h-6 w-6 text-emerald-600" />
              </div>
              <div className="h-12 w-12 rounded-xl bg-brand-50 flex items-center justify-center">
                <IconUsers className="h-6 w-6 text-brand-600" />
              </div>
              <div className="h-12 w-12 rounded-xl bg-amber-50 flex items-center justify-center">
                <IconTrendingUp className="h-6 w-6 text-amber-600" />
              </div>
            </div>
            <p className="text-sm font-bold text-zinc-900">İçeriğinle etkileşimi kolaylaştırarak daha fazla kullanıcıya ulaş</p>
          </motion.div>

          {/* Card 6: Track clicks */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="rounded-2xl border border-brand-100 bg-brand-50/40 p-6 transition-all duration-300"
          >
            <h3 className="text-sm font-bold text-zinc-900">Tıklamaları takip et, kitlenizi anlayın</h3>
            <div className="mt-4 space-y-1.5">
              {/* OS breakdown table */}
              <div className="flex items-center gap-2 text-xs">
                <span className="text-zinc-400 w-16">Cihazlar</span>
                <span className="font-semibold text-zinc-900 border-b-2 border-zinc-900 pb-0.5">İşletim Sistemi</span>
                <span className="text-zinc-400">Tarayıcı</span>
              </div>
              <div className="space-y-1 mt-2">
                {[
                  { name: "iOS", pct: 45 },
                  { name: "Android", pct: 35 },
                  { name: "Windows", pct: 15 },
                  { name: "MacOS", pct: 5 },
                ].map((os) => (
                  <div key={os.name} className="flex items-center gap-3">
                    <span className="text-xs text-zinc-600 w-16">{os.name}</span>
                    <div className="flex-1 h-2 rounded-full bg-zinc-100 overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${os.pct}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        className="h-full rounded-full bg-brand-400"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   HOW IT WORKS - 3 Steps
   ═══════════════════════════════════════════════════════════════ */
const steps = [
  { step: "1", title: "Kayıt Ol", description: "30 saniyede ücretsiz hesabını oluştur ve hemen başla.", icon: "user" as const, color: "from-brand-500 to-brand-600" },
  { step: "2", title: "Bağlantılarını Ekle", description: "Sosyal medya, web siten, mağazan — tüm bağlantılarını ekle ve özelleştir.", icon: "link" as const, color: "from-pink-500 to-rose-500" },
  { step: "3", title: "Paylaş & Büyü", description: "Tıkla sayfanı her yerde paylaş. Analitiklerle büyümeni takip et.", icon: "trending" as const, color: "from-cyan-500 to-blue-500" },
];

const stepIcons = {
  user: IconUsers,
  link: IconLink,
  trending: IconTrendingUp,
};

function HowItWorks() {
  return (
    <section className="relative py-24 sm:py-32 bg-zinc-950">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="text-center"
        >
          <motion.h2 variants={fadeUp} custom={1} className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            3 adımda hazır
          </motion.h2>
          <motion.p variants={fadeUp} custom={2} className="mt-3 text-base text-zinc-400 max-w-md mx-auto">
            Karmaşık kurulumlar yok. Hemen başla, anında paylaş.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={stagger}
          className="mt-16 grid gap-8 md:grid-cols-3"
        >
          {steps.map((step, i) => (
            <motion.div key={step.step} variants={fadeUp} custom={i} className="relative text-center group">
              {/* Step number badge */}
              <div className="relative mx-auto w-fit">
                <motion.div
                  whileHover={{ rotate: [0, -5, 5, 0] }}
                  className={cn("mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br shadow-xl transition-shadow group-hover:shadow-2xl", step.color)}
                >
                  {(() => { const Icon = stepIcons[step.icon]; return <Icon className="h-9 w-9 text-white" />; })()}
                </motion.div>
                <span className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold text-white shadow-md border border-zinc-700">
                  {step.step}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className="absolute top-10 left-[calc(50%+48px)] hidden w-[calc(100%-96px)] border-t-2 border-dashed border-zinc-700 md:block" />
              )}
              <h3 className="mt-6 text-xl font-bold text-white">{step.title}</h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed max-w-[260px] mx-auto">{step.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   TESTIMONIAL CAROUSEL
   ═══════════════════════════════════════════════════════════════ */
const carouselTestimonials = [
  {
    quote: "Deep link'e geçtikten sonra Instagram bio tıklamalarım %40 arttı. Takipçilerim artık bozuk tarayıcı yerine direkt uygulamaya düşüyor.",
    name: "Elif Korkmaz",
    role: "YouTuber, 120K takipçi",
    avatar: "/testimonials/elif-lg.jpg",
  },
  {
    quote: "İlk haftada 3.200 tıklama aldım. Analitik paneli sayesinde hangi linkin daha iyi performans gösterdiğini görüp stratejimi anlık optimize edebildim.",
    name: "Burak Yılmaz",
    role: "Fitness Influencer",
    avatar: "/testimonials/burak-lg.jpg",
  },
  {
    quote: "Basit ve hızlı. 2 dakikada kurdum, paylaştım, bitti.",
    name: "Zeynep Aydın",
    role: "Moda Bloggerı",
    avatar: "/testimonials/zeynep-lg.jpg",
  },
  {
    quote: "Ajansımızdaki 12 müşterinin bio link'ini tek panelden yönetiyoruz. ₺ faturalama da cabası.",
    name: "Kaan Demir",
    role: "Dijital Ajans Kurucusu",
    avatar: "/testimonials/kaan-lg.jpg",
  },
];

function TestimonialCarousel() {
  const [current, setCurrent] = useState(0);
  const total = carouselTestimonials.length;

  const prev = useCallback(() => setCurrent((c) => (c - 1 + total) % total), [total]);
  const next = useCallback(() => setCurrent((c) => (c + 1) % total), [total]);

  const t = carouselTestimonials[current];

  return (
    <section className="relative overflow-hidden bg-zinc-950 py-24 sm:py-32">
      {/* Animated gradient top border */}
      <motion.div
        animate={{ backgroundPosition: ["0% 0%", "200% 0%"] }}
        transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
        className="absolute top-0 left-0 right-0 h-px"
        style={{ backgroundImage: "linear-gradient(90deg, transparent, #7c5cff, #ec4899, #06b6d4, transparent)", backgroundSize: "200% 100%" }}
      />

      {/* Ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-brand-600/5 rounded-full blur-3xl" />

      <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-12"
        >
          <div className="flex justify-center mb-5">
            <div className="flex gap-1">
              {Array.from({ length: 5 }).map((_, j) => (
                <IconStar key={j} className="h-5 w-5 fill-amber-400 text-amber-400" />
              ))}
            </div>
          </div>
          <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Kullanıcılarımız ne diyor?
          </h2>
        </motion.div>

        {/* Avatar */}
        <motion.div
          key={`avatar-${current}`}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="mx-auto mb-8"
        >
          <div className="relative mx-auto w-fit">
            <div className="absolute -inset-2 rounded-[42%] bg-gradient-to-br from-brand-400/20 to-pink-400/20 blur-sm" />
            <Image
              src={t.avatar}
              alt={t.name}
              width={208}
              height={208}
              className="relative mx-auto h-44 w-44 rounded-[40%] object-cover shadow-xl sm:h-52 sm:w-52"
              sizes="(min-width: 640px) 208px, 176px"
            />
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          <motion.div
            key={`quote-${current}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.35 }}
          >
            <p className="font-display text-2xl font-extrabold italic leading-snug text-white sm:text-3xl lg:text-4xl">
              &ldquo;{t.quote}&rdquo;
            </p>
            <p className="mt-6 text-sm text-zinc-400">
              {t.name},<br />{t.role}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Navigation + dots */}
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            onClick={prev}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-zinc-400 transition-all hover:border-zinc-600 hover:text-zinc-200 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            aria-label="Önceki"
          >
            <IconChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            {carouselTestimonials.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  i === current ? "w-6 bg-brand-500" : "w-2 bg-zinc-700 hover:bg-zinc-600"
                )}
                aria-label={`Testimonial ${i + 1}`}
              />
            ))}
          </div>
          <button
            onClick={next}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900 text-zinc-400 transition-all hover:border-zinc-600 hover:text-zinc-200 hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            aria-label="Sonraki"
          >
            <IconChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   BOTTOM CTA
   ═══════════════════════════════════════════════════════════════ */
function CTASection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-brand-800 via-brand-700 to-brand-800 py-24 sm:py-32">
      {/* Decorative blur element */}
      <div className="absolute left-0 bottom-0 h-96 w-72 bg-cyan-400/8 blur-[100px] rounded-full" />

      <div className="relative mx-auto max-w-2xl px-4 text-center sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <p className="text-sm font-semibold text-brand-200 uppercase tracking-wider mb-4">Hemen Başla</p>
          <h2 className="font-display text-3xl font-extrabold text-white sm:text-4xl lg:text-5xl leading-tight">
            İnternetindeki köşeni{" "}
            <span className="text-cyan-300">bugün başlat</span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-10 flex flex-col items-center"
        >
          <ClaimLinkInput />
          <div className="mt-4 flex items-center gap-4 text-[13px] text-white/50">
            <span className="flex items-center gap-1.5">
              <IconCheck className="h-3.5 w-3.5 text-emerald-400" />
              14 gün ücretsiz dene
            </span>
            <span className="flex items-center gap-1.5">
              <IconCheck className="h-3.5 w-3.5 text-emerald-400" />
              ₺ fiyatlandırma
            </span>
            <span className="flex items-center gap-1.5">
              <IconCheck className="h-3.5 w-3.5 text-emerald-400" />
              İstediğin zaman iptal
            </span>
          </div>

          {/* FAQ link — folded into CTA */}
          <p className="mt-8 text-sm text-white/40">
            Aklında soru mu var?{" "}
            <a
              href="/faq"
              className="font-semibold text-white/60 underline underline-offset-4 hover:text-white/80 transition-colors"
            >
              Sık Sorulan Sorular &rarr;
            </a>
          </p>
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Blog CTA ─── */
function BlogCTA() {
  const posts = [
    {
      title: "Deep Link Nedir? Neden Önemli?",
      slug: "deep-link-nedir",
      excerpt: "Instagram ve TikTok'taki linklerinin neden açılmadığını ve deep link teknolojisiyle bunu nasıl çözebileceğini öğren.",
    },
    {
      title: "Bio Link Sayfanı Nasıl Optimize Edersin?",
      slug: "bio-link-optimizasyonu",
      excerpt: "Tıklama oranını artıran tasarım, sıralama ve içerik ipuçları. Profilini bir üst seviyeye taşı.",
    },
    {
      title: "İçerik Üreticileri İçin Büyüme Rehberi",
      slug: "icerik-ureticileri-buyume-rehberi",
      excerpt: "Sosyal medyada büyümenin ve takipçilerini gelire dönüştürmenin yolları.",
    },
  ];

  return (
    <section className="relative overflow-hidden border-t border-white/[0.06] bg-zinc-950 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Blog&apos;dan Öne Çıkanlar
          </h2>
          <p className="mt-3 text-sm text-zinc-400 max-w-lg mx-auto">
            Bio link, deep link ve sosyal medya stratejileri hakkında rehberler
          </p>
        </motion.div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post, i) => (
            <motion.div
              key={post.slug}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
            >
              <Link
                href={`/blog/${post.slug}`}
                className="group block rounded-2xl border border-white/[0.06] bg-zinc-900/60 p-6 transition-colors hover:border-white/[0.12] hover:bg-zinc-900/80 h-full"
              >
                <h3 className="text-base font-semibold text-white group-hover:text-brand-400 transition-colors">
                  {post.title}
                </h3>
                <p className="mt-2 text-sm text-zinc-400 line-clamp-3">
                  {post.excerpt}
                </p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-brand-400">
                  Devamını Oku <IconArrowRight className="h-3 w-3" />
                </span>
              </Link>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="mt-10 text-center"
        >
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-zinc-900/60 px-6 py-2.5 text-sm font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
          >
            Tüm Yazılar <IconArrowRight className="h-3.5 w-3.5" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

export default function LandingBelowFold() {
  return (
    <>
      <FeaturesTimeline />
      <AnalyticsSection />
      <AdvantagesSection />
      <HowItWorks />
      <TestimonialCarousel />
      <BlogCTA />
      <CTASection />
    </>
  );
}
