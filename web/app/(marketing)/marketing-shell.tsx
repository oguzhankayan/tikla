"use client";

import Link from "next/link";
import { createContext, useContext } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence, useScroll, useMotionValueEvent, MotionConfig } from "framer-motion";
import { useState } from "react";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { IconMenu2, IconX } from "@tabler/icons-react";

import { KvkkConsentBanner } from "@/components/kvkk-consent-banner";

// Auth context for marketing pages — fed by server-side auth() in layout.tsx
const MarketingAuthContext = createContext(false);
export function useMarketingAuth() {
  return useContext(MarketingAuthContext);
}

/* ─── Navigation ─── */
const navLinks = [
  { label: "Özellikler", href: "/features" },
  { label: "Şablonlar", href: "/templates" },
  { label: "Fiyatlar", href: "/pricing" },
  { label: "Blog", href: "/blog" },
];

function Navbar({ isSignedIn }: { isSignedIn: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { scrollY } = useScroll();
  const pathname = usePathname();

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 20);
  });

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4 }}
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        scrolled
          ? "bg-white/70 backdrop-blur-md border-b border-zinc-200/60 shadow-sm shadow-zinc-200/20"
          : "bg-transparent"
      )}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center">
          <Image
            src="/logo-full.svg"
            alt="Tıkla"
            width={100}
            height={25}
            className="h-6 w-auto"
            priority
          />
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => {
            const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition-colors relative after:absolute after:bottom-[-4px] after:left-0 after:h-[2px] after:bg-brand-500 after:transition-all after:duration-300 focus-visible:outline-none",
                  isActive
                    ? "text-zinc-900 after:w-full"
                    : "text-zinc-500 hover:text-zinc-900 focus-visible:text-zinc-900 after:w-0 hover:after:w-full focus-visible:after:w-full"
                )}
              >
                {link.label}
              </Link>
            );
          })}

          {isSignedIn ? (
            <Link href="/dashboard/my-tiklam">
              <Button variant="accent" size="sm" className="shadow-sm shadow-brand-500/20">
                Panele Git
              </Button>
            </Link>
          ) : (
            <>
              <Link href="/sign-in">
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
                >
                  Giriş Yap
                </Button>
              </Link>
              <Link href="/sign-up">
                <Button variant="accent" size="sm" className="shadow-sm shadow-brand-500/20">
                  Hemen Başla
                </Button>
              </Link>
            </>
          )}
        </div>

        <button
          className="inline-flex items-center justify-center rounded-lg p-2.5 text-zinc-600 hover:bg-zinc-100 md:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          onClick={() => setMobileOpen(!mobileOpen)}
          aria-label="Menüyü aç/kapat"
        >
          {mobileOpen ? <IconX className="h-5 w-5" /> : <IconMenu2 className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="md:hidden overflow-hidden"
        >
          <div
            className="grid transition-[grid-template-rows] duration-200"
            style={{ gridTemplateRows: "1fr" }}
          >
            <div className="min-h-0 border-t border-zinc-200 bg-white px-4 pb-6 pt-4">
              <div className="flex flex-col gap-4">
                {navLinks.map((link) => {
                  const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "text-sm font-medium focus-visible:outline-none focus-visible:text-brand-600",
                        isActive ? "text-brand-600" : "text-zinc-700"
                      )}
                    >
                      {link.label}
                    </Link>
                  );
                })}

                {isSignedIn ? (
                  <Link href="/dashboard/my-tiklam">
                    <Button variant="accent" size="sm" className="w-full">
                      Panele Git
                    </Button>
                  </Link>
                ) : (
                  <>
                    <Link href="/sign-in">
                      <Button
                        variant="ghost"
                        size="sm"
                        className="w-full text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 border border-zinc-200"
                      >
                        Giriş Yap
                      </Button>
                    </Link>
                    <Link href="/sign-up">
                      <Button variant="accent" size="sm" className="w-full">
                        Hemen Başla
                      </Button>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
      </AnimatePresence>
    </motion.header>
  );
}

/* ─── Footer ─── */
const footerSections = [
  {
    title: "Ürün",
    links: [
      { label: "Özellikler", href: "/features" },
      { label: "Fiyatlar", href: "/pricing" },
      { label: "Şablonlar", href: "/templates" },
      { label: "Desteklenen Uygulamalar", href: "/features" },
      { label: "Analitik", href: "/features" },
    ],
  },
  {
    title: "Şirket",
    links: [
      { label: "Hakkımızda", href: "/about" },
      { label: "Blog", href: "/blog" },
      { label: "İletişim", href: "/contact" },
      { label: "SSS", href: "/faq" },
    ],
  },
  {
    title: "Yasal",
    links: [
      { label: "Gizlilik Politikası", href: "/privacy" },
      { label: "Kullanım Koşulları", href: "/terms" },
      { label: "Çerez Politikası", href: "/cookies" },
      { label: "Teslimat ve İade Şartları", href: "/delivery-returns" },
      { label: "Mesafeli Satış Sözleşmesi", href: "/distance-sales" },
    ],
  },
];

function Footer() {
  return (
    <footer className="border-t border-zinc-800 bg-zinc-950 text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="flex items-center">
              <Image
                src="/logo-full.svg"
                alt="Tıkla"
                width={100}
                height={25}
                className="h-7 w-auto brightness-0 invert"
              />
            </Link>
            <p className="mt-4 text-sm leading-relaxed text-zinc-500">
              Süper güçlü link-in-bio. Deep link desteği, harika temalar
              ve güçlü analitikler ile içerik üreticileri için.
            </p>
            {/* Social links moved here for better grouping */}
            <div className="mt-5 flex items-center gap-4">
              <a href="https://x.com/tiklato" target="_blank" rel="noopener noreferrer" className="flex h-11 w-11 items-center justify-center rounded-lg bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" aria-label="Twitter">
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
              </a>
              <a href="https://www.instagram.com/tikla.to" target="_blank" rel="noopener noreferrer" className="flex h-11 w-11 items-center justify-center rounded-lg bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" aria-label="Instagram">
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" /></svg>
              </a>
              <a href="https://www.tiktok.com/@tikla.to" target="_blank" rel="noopener noreferrer" className="flex h-11 w-11 items-center justify-center rounded-lg bg-zinc-900 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500" aria-label="TikTok">
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" /></svg>
              </a>
            </div>
          </div>

          {footerSections.map((section) => (
            <div key={section.title}>
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">{section.title}</h4>
              <ul className="mt-4 space-y-3">
                {section.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="text-sm text-zinc-500 transition-colors hover:text-zinc-300"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-6 border-t border-zinc-800/60 pt-8 md:flex-row">
          <p className="text-sm text-zinc-600">
            &copy; {new Date().getFullYear()} Tıkla. Tüm hakları saklıdır.
          </p>
          <div className="flex items-center gap-4">
            {/* Visa */}
            <svg className="h-8 w-auto" viewBox="0 0 780 500" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Visa">
              <rect width="780" height="500" rx="40" fill="#1A1F71" />
              <path d="M293.2 348.7l33.4-195.7h53.4l-33.4 195.7h-53.4zm221.5-190.9c-10.6-4-27.2-8.3-47.9-8.3-52.8 0-90 26.6-90.2 64.7-.3 28.2 26.6 43.9 46.9 53.3 20.8 9.6 27.8 15.8 27.7 24.4-.1 13.2-16.6 19.2-32 19.2-21.4 0-32.7-3-50.3-10.2l-6.9-3.1-7.5 43.8c12.5 5.5 35.6 10.2 59.6 10.5 56.2 0 92.6-26.3 93-67 .2-22.3-14-39.3-44.8-53.3-18.6-9.1-30.1-15.1-30-24.3 0-8.1 9.7-16.8 30.6-16.8 17.4-.3 30.1 3.5 39.9 7.5l4.8 2.3 7.3-42.7h-.2zm139.4-4.8h-41.3c-12.8 0-22.4 3.5-28 16.3l-79.4 179.7h56.2s9.2-24.1 11.2-29.4h68.6c1.6 6.9 6.5 29.4 6.5 29.4h49.7l-43.5-196zm-65.8 126.4c4.4-11.3 21.4-54.8 21.4-54.8-.3.5 4.4-11.4 7.1-18.8l3.6 17s10.3 47 12.5 56.6h-44.6zM285.5 153l-52.4 133.6-5.6-27.2c-9.7-31.2-39.9-65-73.7-81.9l47.9 171.1h56.6l84.2-195.6h-57z" fill="white" />
              <path d="M168.4 153h-86.2l-.7 3.8c67.1 16.2 111.5 55.4 130 102.5l-18.8-90.1c-3.2-12.4-12.6-15.8-24.3-16.2z" fill="#F9A533" />
            </svg>
            {/* MasterCard */}
            <svg className="h-8 w-auto" viewBox="0 0 780 500" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="MasterCard">
              <rect width="780" height="500" rx="40" fill="#16366F" />
              <circle cx="330" cy="250" r="140" fill="#D9222A" />
              <circle cx="450" cy="250" r="140" fill="#EE9F2D" />
              <path d="M390 138.6c-32.5 25.4-53.4 64.8-53.4 109.4s20.9 84 53.4 109.4c32.5-25.4 53.4-64.8 53.4-109.4s-20.9-84-53.4-109.4z" fill="#EB6100" />
            </svg>
            {/* iyzico ile Öde */}
            <svg className="h-8 w-auto" viewBox="0 0 300 100" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="iyzico ile Öde">
              <rect width="300" height="100" rx="12" fill="#F0F4FF" />
              <path d="M20 30 L50 30 L50 50 L35 50 L20 35 Z" fill="url(#iyzicoGrad)" />
              <defs>
                <linearGradient id="iyzicoGrad" x1="20" y1="30" x2="50" y2="50" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#B8CEFF" />
                  <stop offset="1" stopColor="#4A7DFF" />
                </linearGradient>
              </defs>
              <text x="60" y="48" fontFamily="Arial, sans-serif" fontWeight="bold" fontSize="24" fill="#2962FF">iyzico</text>
              <text x="60" y="78" fontFamily="Arial, sans-serif" fontWeight="600" fontSize="18" fill="#4A5568">ile Öde</text>
            </svg>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function MarketingShell({
  isSignedIn,
  children,
}: {
  isSignedIn: boolean;
  children: React.ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <MarketingAuthContext.Provider value={isSignedIn}>
        <div className="flex min-h-screen flex-col">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-brand-600 focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg"
          >
            Ana içeriğe geç
          </a>
          <Navbar isSignedIn={isSignedIn} />
          <main id="main-content" className="flex-1">{children}</main>

          <KvkkConsentBanner />
          <Footer />
        </div>
      </MarketingAuthContext.Provider>
    </MotionConfig>
  );
}
