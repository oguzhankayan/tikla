"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { SignUpButton } from "@clerk/nextjs";
import { useMarketingAuth } from "../marketing-shell";
import {
  IconArrowRight,
  IconBolt,
  IconLink,
  IconChartBar,
  IconQrcode,
  IconGlobe,
  IconDeviceMobile,
  IconPointer,
  IconEye,
  IconStack2,
  IconPalette,
  IconUsers,
  IconShield,
  IconTrendingUp,
  IconExternalLink,
  IconCheck,
  IconChevronUp,
} from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { getPlatformById } from "@/lib/platforms";
import { PLATFORM_TABLER_ICONS } from "@/lib/tabler-platform-icons";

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

/* ─── Hero ─── */
function FeaturesHero() {
  const isSignedIn = useMarketingAuth();

  return (
    <section className="relative pt-32 pb-24 sm:pt-40 sm:pb-32 overflow-hidden">
      {/* Subtle gradient background */}
      <div className="absolute inset-0 bg-gradient-to-b from-brand-50/40 to-white" />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 text-center">
        <motion.div initial="hidden" animate="visible" variants={stagger}>
          <motion.div variants={fadeUp} custom={0} className="flex justify-center mb-10">
            <span className="inline-flex items-center gap-2.5 rounded-full border border-brand-200/60 bg-white/90 backdrop-blur-sm px-5 py-2.5 text-sm text-zinc-600 shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
              </span>
              <span className="font-medium">Tüm Özellikler</span>
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            custom={1}
            className="font-display text-4xl font-black tracking-tight text-zinc-900 sm:text-5xl lg:text-6xl lg:leading-[1.08]"
          >
            Linklerini{" "}
            <span className="text-brand-500">
              süper güçlü
            </span>{" "}
            yap.
          </motion.h1>

          <motion.p
            variants={fadeUp}
            custom={2}
            className="mx-auto mt-6 max-w-2xl text-lg text-zinc-500 sm:text-xl leading-relaxed"
          >
            Deep link desteği, bio sayfası oluşturucu, QR kod, analitik ve daha fazlası.
            Tek platformda her şeyi yönet.
          </motion.p>

          <motion.div variants={fadeUp} custom={3} className="mt-10 flex flex-col items-center gap-4">
            {isSignedIn ? (
              <Link href="/dashboard/my-tiklam">
                <Button variant="accent" size="lg" className="text-base px-8 py-6 rounded-2xl shadow-lg shadow-brand-500/25 hover:shadow-xl hover:shadow-brand-500/30 transition-all">
                  Panele Git <IconArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            ) : (
              <SignUpButton mode="modal">
                <Button variant="accent" size="lg" className="text-base px-8 py-6 rounded-2xl shadow-lg shadow-brand-500/25 hover:shadow-xl hover:shadow-brand-500/30 transition-all">
                  Hemen Başla <IconArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </SignUpButton>
            )}
            <p className="text-sm text-zinc-400">Hemen başla &middot; Pro&apos;yu 14 gün dene</p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Phone Frame ─── */
function PhoneFrame({ children, label, labelColor }: { children: React.ReactNode; label: string; labelColor: string }) {
  return (
    <div className="flex flex-col items-center gap-3">
      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${labelColor}`}>
        {label}
      </span>
      <div className="relative w-[260px] sm:w-[280px]">
        <div className="rounded-[2.5rem] border-[3px] border-zinc-700 bg-black p-2 shadow-2xl shadow-black/50">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-b-2xl z-30" />
          <div className="rounded-[2rem] overflow-hidden bg-white">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── Deep Link (merged explainer + visual demo) ─── */
function DeepLinkSection() {
  return (
    <section className="relative py-24 sm:py-32 bg-zinc-950 text-white overflow-hidden">
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
        >
          <motion.p variants={fadeUp} custom={0} className="text-sm font-semibold text-brand-400 uppercase tracking-wider mb-4">
            Deep Link Teknolojisi
          </motion.p>
          <motion.h2
            variants={fadeUp}
            custom={1}
            className="font-display text-3xl font-black sm:text-4xl lg:text-5xl lg:leading-[1.1] max-w-2xl"
          >
            Linkler tarayıcıda değil, direkt uygulamada açılır.
          </motion.h2>
          <motion.p
            variants={fadeUp}
            custom={2}
            className="mt-5 max-w-2xl text-lg text-zinc-400 leading-relaxed"
          >
            Dönüşüm oranını 3-5x artıran tek fark: kullanıcın zaten giriş yapmış, tek tıkla hedefe ulaşır.
          </motion.p>
        </motion.div>

        {/* Two models side by side */}
        <div className="mt-16 grid gap-8 lg:grid-cols-2">
          {/* Model 1: Classic Deep Link */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-8 backdrop-blur-sm hover:border-white/[0.12] transition-colors"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/15 ring-1 ring-brand-500/20">
                <IconDeviceMobile className="h-6 w-6 text-brand-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Uygulama Deep Link</h3>
                <p className="text-sm text-zinc-400">Direkt uygulamaya yönlendir</p>
              </div>
            </div>

            <p className="text-zinc-300 leading-relaxed mb-6">
              Kullanıcı linke tıkladığında <span className="text-white font-semibold">direkt uygulamada</span> açılır.
              Instagram profili? Instagram uygulamasında. YouTube videosu? YouTube uygulamasında.
              Kullanıcı zaten giriş yapmış olduğu için <span className="text-brand-400 font-semibold">beğenme, yorum, abone olma</span> tek tık.
            </p>

            {/* Visual flow */}
            <div className="rounded-2xl bg-zinc-900/80 border border-white/5 p-6">
              <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">Nasıl Çalışır?</p>
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-col items-center gap-2">
                  <div className="h-12 w-12 rounded-xl bg-white/10 flex items-center justify-center">
                    <IconPointer className="h-5 w-5 text-zinc-300" />
                  </div>
                  <span className="text-[11px] text-zinc-500">Tıkla</span>
                </div>
                <IconArrowRight className="h-4 w-4 text-zinc-600 shrink-0" />
                <div className="flex flex-col items-center gap-2">
                  <div className="h-12 w-12 rounded-xl bg-brand-500/20 flex items-center justify-center">
                    <IconBolt className="h-5 w-5 text-brand-400" />
                  </div>
                  <span className="text-[11px] text-zinc-500">Algıla</span>
                </div>
                <IconArrowRight className="h-4 w-4 text-zinc-600 shrink-0" />
                <div className="flex flex-col items-center gap-2">
                  <div className="h-12 w-12 rounded-xl bg-green-500/20 flex items-center justify-center">
                    <IconDeviceMobile className="h-5 w-5 text-green-400" />
                  </div>
                  <span className="text-[11px] text-zinc-500">Uygulamada Aç</span>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {["youtube", "instagram", "tiktok", "spotify", "x"].map((id) => {
                  const p = getPlatformById(id);
                  return p ? (
                    <div key={id} className="flex items-center gap-1.5 rounded-lg bg-white/5 px-2.5 py-1.5">
                      {PLATFORM_TABLER_ICONS[id] ? (() => {
                        const TIcon = PLATFORM_TABLER_ICONS[id];
                        return <TIcon size={16} stroke={1.5} color={p.color} />;
                      })() : (
                        <img src={p.iconUrl} alt={p.name} className="h-4 w-4" />
                      )}
                      <span className="text-xs text-zinc-400">{p.name}</span>
                    </div>
                  ) : null;
                })}
              </div>
            </div>
          </motion.div>

          {/* Model 2: Smart Redirect Deep Link */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="rounded-2xl border border-white/[0.08] bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-8 backdrop-blur-sm hover:border-white/[0.12] transition-colors"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-500/15 ring-1 ring-brand-500/20">
                <IconGlobe className="h-6 w-6 text-brand-400" />
              </div>
              <div>
                <h3 className="text-xl font-bold">Akıllı Yönlendirme</h3>
                <p className="text-sm text-zinc-400">Cihaza göre otomatik yönlendir</p>
              </div>
            </div>

            <p className="text-zinc-300 leading-relaxed mb-6">
              Tek bir link paylaş, <span className="text-white font-semibold">cihaz otomatik algılansın</span>.
              iPhone&apos;dan tıklayan App Store&apos;a, Android&apos;den tıklayan Play Store&apos;a,
              bilgisayardan tıklayan <span className="text-brand-400 font-semibold">web sitesine</span> yönlendirilir.
              Uygulama yüklüyse direkt uygulamada açılır.
            </p>

            {/* Visual flow */}
            <div className="rounded-2xl bg-zinc-900/80 border border-white/5 p-6">
              <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-4">Nasıl Çalışır?</p>
              <div className="space-y-3">
                {[
                  { device: "iPhone", target: "iOS App / App Store", color: "text-blue-400", bg: "bg-blue-500/20" },
                  { device: "Android", target: "Android App / Play Store", color: "text-green-400", bg: "bg-green-500/20" },
                  { device: "Desktop", target: "Web Sitesi", color: "text-orange-400", bg: "bg-orange-500/20" },
                ].map((row) => (
                  <div key={row.device} className="flex items-center gap-3">
                    <div className={`flex h-9 items-center justify-center rounded-lg ${row.bg} px-3`}>
                      <span className={`text-xs font-semibold ${row.color}`}>{row.device}</span>
                    </div>
                    <IconArrowRight className="h-3.5 w-3.5 text-zinc-600 shrink-0" />
                    <span className="text-sm text-zinc-300">{row.target}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl bg-white/5 p-3 border border-white/5">
                <p className="text-xs text-zinc-400 leading-relaxed">
                  <span className="text-yellow-400 font-semibold">Bonus:</span> Uygulama yüklü değilse mağazaya, yüklüyse direkt ilgili sayfaya yönlendirir. Kullanıcı hiçbir zaman kaybolmaz.
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Comparison: Normal link vs Deep link */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-20 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-8 sm:p-12"
        >
          <h3 className="text-2xl sm:text-3xl font-bold text-center mb-12">
            Normal Link vs <span className="text-brand-400">Tıkla Deep Link</span>
          </h3>
          <div className="grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl bg-red-500/5 border border-red-500/10 p-6">
              <p className="text-sm font-bold text-red-400 mb-4 flex items-center gap-2">
                <IconExternalLink className="h-4 w-4" />
                Normal Link
              </p>
              <ul className="space-y-3">
                {[
                  "Tarayıcıda açılır, uygulama açılmaz",
                  "Kullanıcı tekrar giriş yapmak zorunda",
                  "Beğenme/abone olma için ekstra adımlar",
                  "Yüksek kullanıcı kaybı oranı",
                  "Cihaz fark etmez, hep aynı davranış",
                ].map((text) => (
                  <li key={text} className="flex items-start gap-2 text-sm text-zinc-400">
                    <span className="mt-1 h-1.5 w-1.5 rounded-full bg-red-400/60 shrink-0" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl bg-brand-500/5 border border-brand-500/10 p-6">
              <p className="text-sm font-bold text-brand-400 mb-4 flex items-center gap-2">
                <IconBolt className="h-4 w-4" />
                Tıkla Deep Link
              </p>
              <ul className="space-y-3">
                {[
                  "Direkt uygulamada açılır",
                  "Kullanıcı zaten giriş yapmış",
                  "Tek tıkla beğen, abone ol, satın al",
                  "Dönüşüm oranı 3-5x daha yüksek",
                  "Cihaza göre akıllı yönlendirme",
                ].map((text) => (
                  <li key={text} className="flex items-start gap-2 text-sm text-zinc-300">
                    <IconCheck className="mt-0.5 h-4 w-4 text-brand-400 shrink-0" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>

        {/* Visual Demo: Two-layer bounce system */}
        <div className="mt-20">
          <motion.h3
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-2xl sm:text-3xl font-bold text-center mb-4"
          >
            Kullanıcı <span className="text-brand-400">hiçbir zaman</span> kaybolmaz.
          </motion.h3>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center text-zinc-400 mb-14 max-w-xl mx-auto"
          >
            Uygulama içi tarayıcıda takılan kullanıcıları iki katmanlı akıllı yönlendirme ile kurtarıyoruz.
          </motion.p>

          <div className="grid gap-8 sm:gap-12 lg:grid-cols-2 max-w-4xl mx-auto">
            {/* LEFT: Layer 1 — In-app browser overlay */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <PhoneFrame label="Katman 1 — Sayfa Uyarısı" labelColor="bg-brand-500/20 text-brand-400">
                <div className="h-[440px] sm:h-[480px] relative">
                  <div className="h-full bg-zinc-50 p-4">
                    <div className="flex flex-col items-center pt-8">
                      <div className="w-14 h-14 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center">
                        <span className="text-white text-lg font-bold">S</span>
                      </div>
                      <p className="text-xs font-bold text-zinc-800 mt-2">@seninklinkin</p>
                      <p className="text-[10px] text-zinc-500 mt-0.5">İçerik üreticisi</p>
                    </div>
                    <div className="space-y-2 mt-5">
                      {["🎵 Spotify", "📸 Instagram", "🎬 YouTube"].map((label) => (
                        <div key={label} className="h-10 rounded-xl bg-white border border-zinc-200 flex items-center justify-center text-[11px] font-medium text-zinc-700 shadow-sm">
                          {label}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="absolute inset-0 bg-black/75 backdrop-blur-[2px] z-10" />

                  <motion.div
                    className="absolute top-3 right-4 z-20 flex flex-col items-center"
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
                  >
                    <svg width="40" height="56" viewBox="0 0 40 56">
                      <motion.path
                        d="M20 48 L20 14"
                        stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none"
                        initial={{ pathLength: 0 }} animate={{ pathLength: 1 }}
                        transition={{ duration: 0.6 }}
                      />
                      <motion.path
                        d="M10 24 L20 12 L30 24"
                        stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                      />
                    </svg>
                    <motion.span
                      className="bg-white text-zinc-900 text-[9px] font-bold px-2 py-1 rounded-full shadow-lg mt-1"
                      initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}
                    >
                      Buraya dokun ↑
                    </motion.span>
                  </motion.div>

                  <motion.div
                    className="absolute bottom-4 left-3 right-3 z-20"
                    initial={{ y: 60, opacity: 0 }}
                    whileInView={{ y: 0, opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3, type: "spring", stiffness: 200, damping: 25 }}
                  >
                    <div className="bg-white rounded-2xl p-4 shadow-2xl">
                      <div className="flex items-center gap-2 mb-3">
                        <div className="h-6 w-6 rounded-lg bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center">
                          <span className="text-white text-[8px] font-bold">T</span>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold text-zinc-900">Tıkla</p>
                          <p className="text-[8px] text-zinc-500">Instagram tarayıcısında açtın</p>
                        </div>
                      </div>
                      <p className="text-[11px] font-bold text-zinc-900 mb-1">Daha iyi deneyim için tarayıcıda aç</p>
                      <div className="space-y-2 mt-2">
                        {[
                          "Sağ üstteki ⋯ simgesine dokun",
                          "\"Tarayıcıda Aç\" seçeneğine dokun",
                        ].map((s, i) => (
                          <div key={i} className="flex items-start gap-2">
                            <div className="flex h-4 w-4 items-center justify-center rounded-full bg-brand-100 text-brand-600 text-[8px] font-bold shrink-0 mt-0.5">{i + 1}</div>
                            <p className="text-[10px] text-zinc-600">{s}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                </div>
              </PhoneFrame>

              <div className="mt-5 text-center max-w-[280px] mx-auto">
                <p className="text-sm font-semibold text-brand-400">Adım 1: Akıllı Uyarı</p>
                <p className="text-xs text-zinc-500 mt-1">Uygulama içi tarayıcı algılanır, kullanıcıya &quot;tarayıcıda aç&quot; talimatı gösterilir</p>
              </div>
            </motion.div>

            {/* RIGHT: Layer 2 — Redirect page */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <PhoneFrame label="Katman 2 — Yönlendirme Sayfası" labelColor="bg-brand-500/20 text-brand-400">
                <div className="h-[440px] sm:h-[480px] relative">
                  <div className="h-full bg-gradient-to-br from-brand-600 via-brand-600 to-brand-800 flex flex-col items-center justify-center px-5 relative overflow-hidden">
                    <motion.div
                      className="absolute top-4 right-4 z-20"
                      animate={{ y: [0, -6, 0] }}
                      transition={{ duration: 1.2, repeat: Infinity, ease: "easeInOut" }}
                    >
                      <IconChevronUp className="w-6 h-6 text-white" />
                      <IconChevronUp className="w-6 h-6 text-white/50 -mt-4" />
                    </motion.div>

                    <motion.div
                      className="mb-4"
                      initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5 }}
                    >
                      <span className="text-xl font-bold text-white/90">Tıkla</span>
                    </motion.div>

                    <motion.div
                      className="w-full max-w-[220px]"
                      initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.4, delay: 0.2 }}
                    >
                      <div className="bg-white/15 backdrop-blur-xl rounded-2xl p-5 border border-white/20 shadow-xl">
                        <div className="flex justify-center mb-3">
                          <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center border border-white/30">
                            <IconExternalLink className="w-5 h-5 text-white" />
                          </div>
                        </div>
                        <h3 className="text-sm font-bold text-white text-center">Spotify bağlantısı açılıyor</h3>
                        <p className="text-white/70 text-[10px] text-center mt-1 leading-relaxed">
                          Sağ üstteki menü simgesine dokun ve &quot;Tarayıcıda Aç&quot; seçeneğini seç
                        </p>
                        <div className="bg-black/20 rounded-lg px-3 py-1.5 mt-3">
                          <p className="text-white/60 text-[8px] truncate font-mono text-center">spotify.com/artist/favori</p>
                        </div>
                        <div className="mt-3 flex items-center justify-center gap-1.5 bg-white/20 hover:bg-white/30 text-white font-medium py-2 px-3 rounded-xl border border-white/20 text-[10px]">
                          Bağlantıyı Kopyala
                        </div>
                      </div>
                    </motion.div>

                    <p className="absolute bottom-4 text-white/25 text-[9px]">Powered by Tıkla</p>
                  </div>
                </div>
              </PhoneFrame>

              <div className="mt-5 text-center max-w-[280px] mx-auto">
                <p className="text-sm font-semibold text-brand-400">Adım 2: Yönlendirme Sayfası</p>
                <p className="text-xs text-zinc-500 mt-1">Kullanıcı uyarıyı geçip linke tıklarsa, yönlendirme sayfası devreye girer</p>
              </div>
            </motion.div>
          </div>

          {/* Flow explanation */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mt-16 max-w-3xl mx-auto"
          >
            <div className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 text-center sm:text-left">
                {[
                  { step: "1", text: "Uygulama içi tarayıcı algılanır", icon: IconEye, color: "text-brand-400 bg-brand-500/20" },
                  { step: "2", text: "\"Tarayıcıda aç\" uyarısı gösterilir", icon: IconShield, color: "text-yellow-400 bg-yellow-500/20" },
                  { step: "3", text: "Geçerse yönlendirme sayfası devreye girer", icon: IconExternalLink, color: "text-brand-400 bg-brand-500/20" },
                  { step: "✓", text: "Uygulama açılır", icon: IconDeviceMobile, color: "text-emerald-400 bg-emerald-500/20" },
                ].map((item, i) => (
                  <div key={i} className="flex items-center gap-3 flex-1">
                    {i > 0 && <IconArrowRight className="h-4 w-4 text-zinc-600 shrink-0 hidden sm:block" />}
                    <div className="flex flex-col items-center sm:items-start gap-2">
                      <div className={`flex h-8 w-8 items-center justify-center rounded-xl ${item.color}`}>
                        <item.icon className="h-4 w-4" />
                      </div>
                      <p className="text-[11px] text-zinc-300 leading-snug">{item.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Supported apps */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mt-20 max-w-4xl mx-auto"
        >
          <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-5 text-center">
            Desteklenen Uygulamalar
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {[
              "Instagram", "TikTok", "YouTube", "Spotify", "X (Twitter)",
              "Telegram", "WhatsApp", "Discord", "Twitch", "LinkedIn",
              "Facebook", "Pinterest", "Snapchat", "Threads", "Reddit",
              "Apple Music", "SoundCloud", "YouTube Music", "Deezer",
              "E-Ticaret Platformları", "Affiliate Linkleri",
              "Steam", "Strava", "Notion", "Zoom", "Slack",
            ].map((name) => (
              <span
                key={name}
                className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs text-zinc-400"
              >
                {name}
              </span>
            ))}
            <span className="rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs text-zinc-500">
              +20 daha
            </span>
          </div>
        </motion.div>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <Link
            href="/deep-link-test"
            className="inline-flex items-center gap-2 rounded-2xl bg-brand-600 px-8 py-4 text-base font-bold text-white shadow-lg shadow-brand-500/25 hover:bg-brand-700 transition-colors"
          >
            Hemen Test Et
            <IconArrowRight className="h-5 w-5" />
          </Link>
          <p className="mt-3 text-sm text-zinc-500">
            Herhangi bir linki yapıştır, deep link farkını gör
          </p>
        </motion.div>
      </div>
    </section>
  );
}

/* ─── Other Features ─── */
const features = [
  {
    icon: IconLink,
    title: "Link-in-Bio Sayfası",
    description: "Tüm önemli linklerini tek bir sayfada topla. Temalar, renkler ve fontlarla markana uygun tasarla.",
    color: "text-brand-500",
    bg: "bg-brand-50",
    span: "lg:col-span-2" as const,
  },
  {
    icon: IconChartBar,
    title: "Detaylı Analitik",
    description: "Kim tıklıyor, nereden, hangi cihazdan? Gerçek zamanlı verilerle stratejini şekillendir.",
    color: "text-blue-500",
    bg: "bg-blue-50",
    span: "" as const,
  },
  {
    icon: IconQrcode,
    title: "QR Kod Oluşturucu",
    description: "Her link için anında QR kod oluştur. Markalı renkler ve logonla özelleştir.",
    color: "text-green-500",
    bg: "bg-green-50",
    span: "" as const,
  },
  {
    icon: IconPalette,
    title: "Temalar & Tasarım",
    description: "Hazır temalardan seç ya da sıfırdan oluştur. Arka planlar, buton stilleri, her şey senin.",
    color: "text-brand-500",
    bg: "bg-brand-50",
    span: "" as const,
  },
  {
    icon: IconStack2,
    title: "Çoklu Sayfa",
    description: "Farklı projeler veya kampanyalar için ayrı sayfalar oluştur.",
    color: "text-orange-500",
    bg: "bg-orange-50",
    span: "" as const,
  },
  {
    icon: IconTrendingUp,
    title: "Zamanlı Linkler",
    description: "Kampanya başlangıç ve bitişini otomatize et. Linkler belirli tarih aralığında aktif olsun.",
    color: "text-amber-500",
    bg: "bg-amber-50",
    span: "lg:col-span-2" as const,
  },
  {
    icon: IconUsers,
    title: "Ajans Modu",
    description: "İşletme planıyla ajans oluştur, Pro kullanıcıları davet et. Birden fazla müşteri profilini tek panelden yönet.",
    color: "text-pink-500",
    bg: "bg-pink-50",
    span: "" as const,
  },
];

function FeaturesGrid() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
        >
          <motion.h2
            variants={fadeUp}
            custom={0}
            className="font-display text-3xl font-black tracking-tight text-zinc-900 sm:text-4xl lg:text-5xl"
          >
            İhtiyacın olan her şey, tek yerde.
          </motion.h2>
          <motion.p
            variants={fadeUp}
            custom={1}
            className="mt-5 max-w-xl text-lg text-zinc-500 leading-relaxed"
          >
            Bio sayfası, analitik, QR kod, zamanlama ve daha fazlası.
          </motion.p>
        </motion.div>

        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className={`group relative rounded-2xl border border-zinc-100 bg-white p-6 hover:shadow-lg hover:border-zinc-200/80 transition-all duration-300 ${feature.span}`}
            >
              <div className="relative">
                <div className={`inline-flex h-11 w-11 items-center justify-center rounded-xl ${feature.bg}`}>
                  <feature.icon className={`h-5 w-5 ${feature.color}`} />
                </div>
                <h3 className="mt-4 text-base font-bold text-zinc-900">{feature.title}</h3>
                <p className="mt-2 text-sm text-zinc-500 leading-relaxed">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─── CTA ─── */
function CtaSection() {
  const isSignedIn = useMarketingAuth();

  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative rounded-2xl bg-zinc-950 p-12 sm:p-16 text-center overflow-hidden"
        >
          <div className="relative">
            <h2 className="font-display text-3xl font-black text-white sm:text-4xl lg:text-5xl">
              Linklerini dönüştürmeye başla.
            </h2>
            <p className="mx-auto mt-5 max-w-lg text-zinc-400 leading-relaxed text-lg">
              Ücretsiz başla, Pro&apos;yu 14 gün dene. İstediğinde iptal et.
            </p>
            <div className="mt-10">
              {isSignedIn ? (
                <Link href="/dashboard/my-tiklam">
                  <Button size="lg" className="bg-white text-zinc-900 hover:bg-zinc-100 text-base px-10 py-6 rounded-2xl font-bold transition-colors">
                    Panele Git <IconArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
              ) : (
                <SignUpButton mode="modal">
                  <Button size="lg" className="bg-white text-zinc-900 hover:bg-zinc-100 text-base px-10 py-6 rounded-2xl font-bold transition-colors">
                    Hemen Başla <IconArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </SignUpButton>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}


/* ─── FAQ ─── */
import FAQComponent from "@/components/FAQ";
import FAQSchema from "@/components/FAQSchema";

function FeaturesFAQSection() {
  return (
    <section className="py-24 sm:py-32">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={stagger}
          className="text-center mb-14"
        >
          <motion.h2
            variants={fadeUp}
            custom={0}
            className="font-display text-3xl font-black tracking-tight text-zinc-900 sm:text-4xl"
          >
            Sıkça sorulan sorular
          </motion.h2>
          <motion.p variants={fadeUp} custom={1} className="mt-4 text-lg text-zinc-500">
            Özellikler hakkında merak edilenler.
          </motion.p>
        </motion.div>
        <FAQComponent page="features" />
      </div>
      <FAQSchema page="features" />
    </section>
  );
}

/* ─── Page ─── */
export default function FeaturesPage() {
  return (
    <>
      <FeaturesHero />
      <FeaturesGrid />
      <DeepLinkSection />
      <FeaturesFAQSection />
      <CtaSection />
    </>
  );
}
