"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import {
  IconMessage,
  IconChartBar,
  IconUsers,
  IconHelpCircle,
  IconMenu2,
  IconX,
  IconSettings,
  IconCreditCard,
  IconBolt,
  IconQrcode,
  IconLayoutGrid,
  IconGift,
  IconSparkles,
  IconCrown,
  IconRocket,
  IconMail,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { useUnreadMessages } from "./user-avatar-context";
import { useSessionKeepAlive } from "@/hooks/use-session-keep-alive";

interface NavGroup {
  label?: string;
  items: { label: string; href: string; icon: React.ElementType; badge?: string }[];
}

const navGroups: NavGroup[] = [
  {
    items: [
      { label: "Benim Tıklam", href: "/dashboard/my-tiklam", icon: IconLayoutGrid },
    ],
  },
  {
    label: "İçerik",
    items: [
      { label: "Deep Links", href: "/dashboard/deeplinks", icon: IconBolt },
    ],
  },
  {
    label: "Araçlar",
    items: [
      { label: "Analitik", href: "/dashboard/analytics", icon: IconChartBar },
      { label: "QR Kod", href: "/dashboard/qr", icon: IconQrcode },
      { label: "Mesajlar", href: "/dashboard/messages", icon: IconMessage },
      { label: "Aboneler", href: "/dashboard/subscribers", icon: IconMail },
      { label: "Ajans", href: "/dashboard/agency", icon: IconUsers },
      { label: "Davet Et", href: "/dashboard/referral", icon: IconGift },
    ],
  },
];

const bottomItems = [
  { label: "Ayarlar", href: "/dashboard/settings", icon: IconSettings },
  { label: "Abonelik", href: "/dashboard/billing", icon: IconCreditCard },
  { label: "Yardım", href: "/dashboard/help", icon: IconHelpCircle },
];

export function Sidebar({ userPlan = "free" }: { userPlan?: string }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const unreadMessages = useUnreadMessages();
  useSessionKeepAlive();

  const isActive = (href: string) => {
    if (href === "/dashboard/my-tiklam") return pathname === "/dashboard/my-tiklam" || pathname === "/dashboard";
    return pathname.startsWith(href);
  };

  const NavLink = ({ item, compact }: { item: { label: string; href: string; icon: React.ElementType }; compact?: boolean }) => {
    const active = isActive(item.href);
    const showBadge = item.href === "/dashboard/messages" && unreadMessages > 0;
    return (
      <Link
        href={item.href}
        onClick={() => setMobileOpen(false)}
        className={cn(
          "group relative flex items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-1 focus-visible:ring-offset-zinc-950",
          compact ? "py-2" : "py-2.5",
          active
            ? "text-white"
            : "text-zinc-400 hover:bg-white/4 hover:text-zinc-200"
        )}
      >
        {/* Active indicator background */}
        {active && (
          <motion.div
            layoutId="sidebar-active"
            className="absolute inset-0 rounded-xl bg-white/6"
            transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
          />
        )}

        <div className="relative z-10 flex items-center gap-3">
          <div className="relative">
            <item.icon className={cn(
              "h-[17px] w-[17px] shrink-0 transition-colors duration-200",
              active ? "text-brand-400" : "text-zinc-400 group-hover:text-zinc-300"
            )} />
            {showBadge && (
              <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-red-500 border-2 border-zinc-950" />
              </span>
            )}
          </div>
          <span className="relative z-10">{item.label}</span>
        </div>

        {/* Active left accent */}
        {active && (
          <motion.div
            layoutId="sidebar-accent"
            className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-[3px] rounded-r-full bg-brand-500"
            transition={{ type: "spring", bounce: 0.15, duration: 0.5 }}
          />
        )}
      </Link>
    );
  };

  const NavContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="px-5 py-6">
        <Link href="/dashboard/my-tiklam" className="flex items-center gap-2.5 group" aria-label="Anasayfaya dön">
          <div className="relative">
            <Image src="/icon-rounded.svg" alt="Tıkla" width={34} height={34} className="rounded-lg transition-transform group-hover:scale-105" />
            <div className="absolute inset-0 rounded-lg bg-brand-500/20 opacity-0 group-hover:opacity-100 transition-opacity" />
          </div>
          <div className="flex flex-col">
            <span className="text-base font-bold text-white tracking-tight">Tıkla</span>
            <span className="text-[10px] font-medium text-zinc-600 tracking-widest uppercase -mt-0.5">Kontrol Merkezi</span>
          </div>
        </Link>
      </div>

      {/* Nav groups */}
      <nav className="flex-1 px-3 space-y-5 overflow-y-auto">
        {navGroups.map((group, gi) => (
          <div key={gi}>
            {group.label && (
              <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => (
                <NavLink key={item.href} item={item} />
              ))}
            </div>
          </div>
        ))}
      </nav>

      {/* Plan-based upgrade prompt */}
      <div className="px-3 py-4" role="region" aria-label="Plan bilgisi">
        {userPlan === "business" ? (
          <div className="group block rounded-xl border border-amber-500/20 bg-amber-500/5 p-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/20">
                <IconCrown className="h-4 w-4 text-amber-400" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">İşletme Planı</p>
                <p className="text-[10px] text-zinc-500">Tüm özellikler aktif</p>
              </div>
            </div>
          </div>
        ) : (
          <Link
            href="/dashboard/billing"
            className="group block rounded-xl border border-brand-500/20 bg-brand-500/5 p-3.5 transition-all hover:border-brand-500/30 hover:bg-brand-500/10"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500/20">
                {userPlan === "pro" ? (
                  <IconRocket className="h-4 w-4 text-brand-400" />
                ) : (
                  <IconSparkles className="h-4 w-4 text-brand-400" />
                )}
              </div>
              <div>
                {userPlan === "pro" ? (
                  <>
                    <p className="text-xs font-semibold text-white">İşletmeye Yükselt</p>
                    <p className="text-[10px] text-zinc-500">Müşteri yönetimi ve API erişimi</p>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-semibold text-white">Pro&apos;ya Yükselt</p>
                    <p className="text-[10px] text-zinc-500">Analitik, temalar ve daha fazlası</p>
                  </>
                )}
              </div>
            </div>
          </Link>
        )}
      </div>

      {/* Bottom */}
      <div className="px-3 pb-5 pt-3 space-y-0.5 border-t border-zinc-800/60">
        {bottomItems.map((item) => (
          <NavLink key={item.href} item={item} compact />
        ))}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex lg:w-[232px] lg:flex-col lg:fixed lg:inset-y-0 bg-zinc-950 border-r border-zinc-800/80">
        <NavContent />
      </aside>

      {/* Mobile bottom bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-zinc-800/80 bg-zinc-950 lg:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}>
        <nav className="flex items-center justify-around px-1 py-1.5">
          {[
            { label: "Tıklam", href: "/dashboard/my-tiklam", icon: IconLayoutGrid },
            { label: "Analitik", href: "/dashboard/analytics", icon: IconChartBar },
            { label: "Deep Links", href: "/dashboard/deeplinks", icon: IconBolt },
          ].map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative flex flex-col items-center gap-0.5 rounded-xl px-4 py-2.5 min-h-[44px] text-[10px] font-medium transition-colors",
                  active ? "text-white" : "text-zinc-500 active:text-zinc-300"
                )}
              >
                {active && (
                  <motion.div
                    layoutId="mobile-active"
                    className="absolute inset-0 rounded-xl bg-white/6"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.5 }}
                  />
                )}
                <item.icon className={cn("h-5 w-5 relative z-10", active && "text-brand-400")} />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
          <button
            onClick={() => setMobileOpen(true)}
            className="relative flex flex-col items-center gap-0.5 rounded-xl px-4 py-2.5 min-h-[44px] min-w-[44px] text-[10px] font-medium text-zinc-500 active:text-zinc-300 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            aria-label="Menü"
          >
            {unreadMessages > 0 && (
              <span className="absolute top-1 right-3 flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
              </span>
            )}
            <IconMenu2 className="h-5 w-5" />
            Menü
          </button>
        </nav>
      </div>

      {/* Mobile full menu */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="relative flex h-full w-[280px] flex-col bg-zinc-950 shadow-2xl"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-6 rounded-xl p-2.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
                aria-label="Menüyü kapat"
              >
                <IconX className="h-5 w-5" />
              </button>
              <NavContent />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
