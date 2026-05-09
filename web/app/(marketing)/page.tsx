"use client";

import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useCallback, useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { IconArrowRight, IconCheck } from "@tabler/icons-react";

import { ClaimLinkInput } from "./claim-link-input";

const LandingBelowFold = dynamic(() => import("./landing-below-fold"), {
  loading: () => <div className="min-h-screen" />,
});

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
   HERO SECTION — OVERDRIVE
   Magnetic icons, cinematic entrance, cursor-tracking blob,
   animated gradient text, scroll parallax
   ═══════════════════════════════════════════════════════════════ */


/* ─── Cursor-tracking background blob ─── */
function CursorBlob({
  mouseX,
  mouseY,
  reducedMotion,
}: {
  mouseX: ReturnType<typeof useMotionValue<number>>;
  mouseY: ReturnType<typeof useMotionValue<number>>;
  reducedMotion: boolean;
}) {
  const blobX = useSpring(mouseX, { stiffness: 30, damping: 30, mass: 2 });
  const blobY = useSpring(mouseY, { stiffness: 30, damping: 30, mass: 2 });

  if (reducedMotion) {
    return (
      <div
        className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[900px] h-[700px] rounded-full bg-gradient-to-br from-brand-400/10 via-purple-300/6 to-pink-300/6 blur-3xl opacity-70"
      />
    );
  }

  return (
    <motion.div
      className="absolute w-[900px] h-[700px] rounded-full blur-3xl opacity-70 pointer-events-none will-change-transform"
      style={{
        background: "radial-gradient(ellipse at center, rgba(108,71,255,0.12) 0%, rgba(151,117,255,0.06) 40%, rgba(201,69,239,0.04) 70%, transparent 100%)",
        x: blobX,
        y: blobY,
        translateX: "-50%",
        translateY: "-50%",
      }}
      initial={{ opacity: 0, scale: 0.5 }}
      animate={{ opacity: 0.7, scale: 1 }}
      transition={{ duration: 1.5, ease: "easeOut" }}
    />
  );
}

/* ─── Hero section ─── */
function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion() ?? false;

  // Mouse tracking
  const mouseX = useMotionValue(typeof window !== "undefined" ? window.innerWidth / 2 : 0);
  const mouseY = useMotionValue(typeof window !== "undefined" ? window.innerHeight / 2 : 0);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      if (reducedMotion) return;
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    },
    [mouseX, mouseY, reducedMotion],
  );

  // Scroll parallax
  const { scrollY } = useScroll();
  const bgY = useTransform(scrollY, [0, 600], [0, 120]);
const contentY = useTransform(scrollY, [0, 600], [0, -20]);
  const bgOpacity = useTransform(scrollY, [0, 400], [1, 0.3]);

  return (
    <section
      ref={sectionRef}
      className="relative pt-32 pb-24 sm:pt-40 sm:pb-32 overflow-hidden"
      onMouseMove={handleMouseMove}
    >
      {/* Layered gradient background — parallax layer 1 (slowest) */}
      <motion.div
        className="absolute inset-0"
        style={reducedMotion ? {} : { y: bgY, opacity: bgOpacity }}
      >
        {/* Base gradient */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-b from-brand-50/50 via-brand-50/20 to-white"
          initial={reducedMotion ? {} : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
        />

        {/* Cursor-tracking blob */}
        <CursorBlob mouseX={mouseX} mouseY={mouseY} reducedMotion={reducedMotion} />
      </motion.div>

      {/* Grid pattern — cinematic reveal */}
      <motion.div
        className={`absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.015)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.015)_1px,transparent_1px)] bg-[size:64px_64px] ${reducedMotion ? "[mask-image:radial-gradient(ellipse_80%_60%_at_50%_40%,black_40%,transparent_100%)]" : "hero-grid-animated"}`}
        style={reducedMotion ? {} : { y: bgY }}
      />

      {/* Content — parallax layer 3 (near-static, slight counter-scroll) */}
      <motion.div
        className="relative mx-auto max-w-7xl px-4 sm:px-6"
        style={reducedMotion ? {} : { y: contentY }}
      >
        <div className="flex flex-col lg:flex-row lg:items-center lg:gap-16 xl:gap-24">
          {/* Left column — text content */}
          <motion.div className="flex-1 text-center lg:text-left" initial="hidden" animate="visible" variants={stagger}>

            {/* Announcement badge */}
            <motion.div
              variants={fadeUp}
              custom={0}
              className="flex justify-center lg:justify-start mb-10"
            >
              <Link
                href="/blog"
                className="group inline-flex items-center gap-2.5 rounded-full border border-brand-200/60 bg-white/90 backdrop-blur-sm px-5 py-2.5 text-sm text-zinc-600 shadow-sm hover:shadow-md hover:border-brand-300 transition-all duration-300"
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
                </span>
                <span className="font-medium">Türkiye&apos;nin ilk deep link destekli bio linki</span>
                <IconArrowRight className="h-3.5 w-3.5 text-brand-400 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </motion.div>

            {/* Headline — cinematic text reveal */}
            <motion.h1
              variants={fadeUp}
              custom={1}
              className="font-display text-[2.75rem] font-black tracking-tight text-zinc-900 leading-[1.08] sm:text-6xl lg:text-[3.5rem] xl:text-6xl lg:leading-[1.08]"
            >
              <motion.span
                className="inline-block overflow-hidden"
                initial={reducedMotion ? {} : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.2 }}
              >
                <motion.span
                  className="inline-block"
                  initial={reducedMotion ? {} : { y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.7, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  Türkiye&apos;nin
                </motion.span>
              </motion.span>
              <br />
              <motion.span
                className="inline-block overflow-hidden"
                initial={reducedMotion ? {} : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: 0.45 }}
              >
                <motion.span
                  className={`inline-block ${reducedMotion ? "bg-gradient-to-r from-brand-600 via-purple-500 to-pink-500 bg-clip-text text-transparent" : "hero-gradient-text"}`}
                  initial={reducedMotion ? {} : { y: "110%" }}
                  animate={{ y: "0%" }}
                  transition={{ duration: 0.7, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
                >
                  link-in-bio&apos;su.
                </motion.span>
              </motion.span>
            </motion.h1>

            {/* Subtitle */}
            <motion.p
              variants={fadeUp}
              custom={2}
              className="mt-7 max-w-xl text-lg text-zinc-500 sm:text-xl leading-relaxed mx-auto lg:mx-0"
            >
              Temiz bir bio sayfası. Türkçe arayüz, TL fiyat,
              <br />
              <span className="text-zinc-900 font-semibold">Türk e-ticaret entegrasyonları.</span>
            </motion.p>

            {/* CTA */}
            <motion.div variants={fadeUp} custom={3} className="mt-10 flex flex-col items-center lg:items-start gap-4">
              <ClaimLinkInput />
              <motion.div
                className="flex items-center gap-4 text-sm text-zinc-400"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1.2 }}
              >
                <span className="flex items-center gap-1.5">
                  <IconCheck className="h-3.5 w-3.5 text-emerald-500" />
                  30 saniye kurulum
                </span>
                <span className="flex items-center gap-1.5">
                  <IconCheck className="h-3.5 w-3.5 text-emerald-500" />
                  Kolay kullanım
                </span>
                <span className="flex items-center gap-1.5">
                  <IconCheck className="h-3.5 w-3.5 text-emerald-500" />
                  Hemen başla
                </span>
              </motion.div>
            </motion.div>

            {/* Social proof — staggered spring entrance */}
            <motion.div
              variants={fadeUp}
              custom={4}
              className="mt-16 flex flex-col items-center lg:items-start gap-4"
            >
              <div className="flex -space-x-2.5">
                {Array.from({ length: 8 }).map((_, i) => (
                  <motion.div
                    key={i}
                    className="relative h-10 w-10 overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-zinc-200 to-zinc-300 shadow-sm ring-1 ring-zinc-100"
                    initial={reducedMotion ? {} : { opacity: 0, scale: 0, x: -10 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    transition={{ delay: 0.8 + i * 0.08, type: "spring", stiffness: 300, damping: 20 }}
                  >
                    <Image
                      src={`/avatars/avatar-${i + 1}.jpg`}
                      alt=""
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </motion.div>
                ))}
              </div>
              <p className="text-sm text-zinc-500">
                <span className="font-semibold text-zinc-700">500+</span> içerik üreticisi zaten kullanıyor
              </p>
            </motion.div>
          </motion.div>

          {/* Right column — iPhone mockup */}
          <motion.div
            className="relative mt-16 lg:mt-0 flex justify-center lg:flex-shrink-0"
            initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 60, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1, delay: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="relative w-[280px] sm:w-[300px] lg:w-[320px]">
              {/* Phone frame */}
              <Image
                src="https://res.cloudinary.com/dbigp1qvl/image/upload/v1774875044/iphone-mockup_rsf1ds.png"
                alt="iPhone mockup"
                width={320}
                height={652}
                className="relative z-10 w-full h-auto pointer-events-none select-none"
                priority
              />

              {/* Screen content inside the phone */}
              <div className="absolute z-0 inset-[3.8%] top-[2.2%] bottom-[2.2%] rounded-[12.5%] overflow-hidden bg-gradient-to-b from-rose-50 via-white to-orange-50/30">
                <div className="flex flex-col items-center px-4 pt-10 pb-6">
                  {/* Avatar */}
                  <div className="relative h-16 w-16 rounded-full overflow-hidden shadow-md ring-2 ring-white">
                    <Image
                      src="/avatars/avatar-3.jpg"
                      alt="Profil"
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  </div>
                  {/* Name & bio */}
                  <p className="mt-2.5 text-[13px] font-bold text-zinc-900 tracking-tight">Cem Aydın</p>
                  <p className="mt-0.5 text-[9px] text-zinc-400 font-medium">@cemaydin</p>
                  <p className="mt-1 text-[9px] text-zinc-500 text-center leading-relaxed max-w-[85%]">
                    Content Creator & Dijital Pazarlama
                  </p>

                  {/* Social icons row */}
                  <div className="mt-3 flex items-center gap-2.5">
                    {/* Instagram */}
                    <div className="flex items-center justify-center h-7 w-7 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-orange-400 shadow-sm">
                      <svg className="h-3.5 w-3.5 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M7.03.084c-1.277.06-2.149.264-2.911.563a5.874 5.874 0 0 0-2.123 1.388 5.878 5.878 0 0 0-1.38 2.127C.321 4.926.12 5.8.064 7.076.009 8.354-.005 8.764.001 12.001c.007 3.236.021 3.645.082 4.925.06 1.277.264 2.149.563 2.911.308.789.72 1.457 1.388 2.123a5.872 5.872 0 0 0 2.129 1.38c.763.295 1.636.496 2.913.552 1.278.056 1.689.069 4.947.063 3.257-.007 3.668-.021 4.948-.082 1.28-.06 2.147-.265 2.91-.563a5.881 5.881 0 0 0 2.123-1.388 5.881 5.881 0 0 0 1.38-2.129c.295-.763.496-1.636.552-2.912.056-1.28.069-1.69.063-4.948-.007-3.258-.021-3.668-.082-4.947-.06-1.28-.264-2.148-.563-2.912a5.892 5.892 0 0 0-1.388-2.123A5.857 5.857 0 0 0 19.838.617C19.074.321 18.202.12 16.924.064 15.647.009 15.236-.005 11.977.001 8.718.008 8.31.022 7.03.084M8 12.008a4 4 0 1 1 4.008 3.992A4 4 0 0 1 8 12.008" /></svg>
                    </div>
                    {/* YouTube */}
                    <div className="flex items-center justify-center h-7 w-7 rounded-full bg-red-600 shadow-sm">
                      <svg className="h-3.5 w-3.5 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg>
                    </div>
                    {/* TikTok */}
                    <div className="flex items-center justify-center h-7 w-7 rounded-full bg-zinc-900 shadow-sm">
                      <svg className="h-3.5 w-3.5 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" /></svg>
                    </div>
                    {/* X */}
                    <div className="flex items-center justify-center h-7 w-7 rounded-full bg-zinc-800 shadow-sm">
                      <svg className="h-3 w-3 text-white" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
                    </div>
                  </div>

                  {/* Links */}
                  <div className="mt-4 w-full space-y-2">
                    {/* Link 1 — warm gradient */}
                    <div className="flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-pink-500 px-3.5 py-2.5 shadow-sm">
                      <svg className="h-3.5 w-3.5 text-white/90 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="5 3 19 12 5 21 5 3" /></svg>
                      <span className="text-[10px] font-semibold text-white">Son Videom</span>
                    </div>
                    {/* Link 2 — brand solid */}
                    <div className="flex items-center gap-2.5 rounded-xl bg-brand-600 px-3.5 py-2.5 shadow-sm">
                      <svg className="h-3.5 w-3.5 text-white/90 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>
                      <span className="text-[10px] font-semibold text-white">Portfolyo</span>
                    </div>
                    {/* Link 3 — outline style */}
                    <div className="flex items-center gap-2.5 rounded-xl border-2 border-zinc-800 px-3.5 py-2 shadow-sm bg-white">
                      <svg className="h-3.5 w-3.5 text-zinc-700 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
                      <span className="text-[10px] font-semibold text-zinc-800">Blog Yazılarım</span>
                    </div>
                    {/* Link 4 — emerald */}
                    <div className="flex items-center gap-2.5 rounded-xl bg-emerald-600 px-3.5 py-2.5 shadow-sm">
                      <svg className="h-3.5 w-3.5 text-white/90 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="3" width="20" height="14" rx="2" ry="2" /><line x1="8" y1="21" x2="16" y2="21" /><line x1="12" y1="17" x2="12" y2="21" /></svg>
                      <span className="text-[10px] font-semibold text-white">Online Kurs</span>
                    </div>
                    {/* Link 5 — rose pill */}
                    <div className="flex items-center gap-2.5 rounded-full bg-rose-500 px-3.5 py-2.5 shadow-sm">
                      <svg className="h-3.5 w-3.5 text-white/90 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
                      <span className="text-[10px] font-semibold text-white">Benimle Iletisim Kur</span>
                    </div>
                    {/* Link 6 — dark slate */}
                    <div className="flex items-center gap-2.5 rounded-xl bg-slate-800 px-3.5 py-2.5 shadow-sm">
                      <svg className="h-3.5 w-3.5 text-white/90 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polygon points="10 8 16 12 10 16 10 8" /></svg>
                      <span className="text-[10px] font-semibold text-white">Podcast</span>
                    </div>
                  </div>

                  {/* Footer watermark */}
                  <div className="mt-5 flex items-center gap-1 opacity-40">
                    <svg className="h-2.5 w-2.5 text-zinc-400" viewBox="0 0 24 24" fill="currentColor"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg>
                    <span className="text-[8px] font-medium text-zinc-400">tikla.to/cemaydin</span>
                  </div>
                </div>
              </div>

              {/* Subtle shadow behind phone */}
              <div className="absolute -inset-4 -z-10 rounded-[3rem] bg-zinc-200/40 blur-2xl" />
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}

/* ═══════════════════════════════════════════════════════════════
   PAGE
   ═══════════════════════════════════════════════════════════════ */
export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <LandingBelowFold />
    </>
  );
}
