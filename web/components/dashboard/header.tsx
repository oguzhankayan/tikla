"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { UserButton } from "@clerk/nextjs";
import {
  IconCopy,
  IconCheck,
  IconExternalLink,
  IconPencil,
  IconLoader2,
  IconUser,
} from "@tabler/icons-react";
import { useIsMobile } from "@/hooks/use-media-query";
import { getImageUrl } from "@/lib/image-url";
import { authFetch } from "@/lib/utils/auth-fetch";
import { useUserAvatar } from "./user-avatar-context";

interface HeaderProps {
  title: string;
  subtitle?: string;
  username?: string;
  pageId?: string;
  saveStatus?: "idle" | "saving" | "saved";
  children?: React.ReactNode;
}

export function Header({ title, subtitle, username, pageId, saveStatus = "idle", children }: HeaderProps) {
  const isMobile = useIsMobile();
  const router = useRouter();
  const userAvatar = useUserAvatar();
  const [copied, setCopied] = useState(false);
  const [editingSlug, setEditingSlug] = useState(false);
  const [slugValue, setSlugValue] = useState(username || "");
  const [slugSaving, setSlugSaving] = useState(false);
  const [slugError, setSlugError] = useState("");
  const bioLink = `tikla.to/${username || ""}`;
  const slugDialogRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Focus management for slug dialog
  useEffect(() => {
    if (editingSlug) {
      previousFocusRef.current = document.activeElement as HTMLElement;
    } else if (previousFocusRef.current) {
      previousFocusRef.current.focus();
      previousFocusRef.current = null;
    }
  }, [editingSlug]);

  // Focus trap for slug dialog
  const handleSlugDialogKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key !== "Tab" || !slugDialogRef.current) return;
    const focusable = slugDialogRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), textarea, input:not([disabled]), select, [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${bioLink}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handleSlugSave = async () => {
    if (!pageId || !slugValue.trim()) return;
    const cleaned = slugValue.toLowerCase().replace(/[^a-z0-9-]/g, "");
    if (cleaned === username) {
      setEditingSlug(false);
      return;
    }
    setSlugSaving(true);
    setSlugError("");
    try {
      const res = await authFetch(`/api/pages/${pageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug: cleaned }),
      });
      if (res.ok) {
        setEditingSlug(false);
        router.push(`/dashboard/${cleaned}`);
      } else {
        const data = await res.json().catch(() => ({}));
        setSlugError(data.error || "URL değiştirilemedi");
      }
    } catch {
      setSlugError("İnternet bağlantınızı kontrol edin.");
    } finally {
      setSlugSaving(false);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-zinc-950">
        <div className="flex h-[52px] items-center gap-3 px-5 sm:px-8">
          {/* Title */}
          <h1 className="text-[15px] font-semibold text-white truncate leading-tight shrink-0">{title}</h1>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Save status */}
          {saveStatus !== "idle" && (
            <span className={`text-[11px] font-medium transition-opacity duration-300 shrink-0 ${saveStatus === "saving" ? "text-zinc-500" : "text-emerald-400"}`}>
              {saveStatus === "saving" ? "Kaydediliyor..." : "Kaydedildi"}
            </span>
          )}

          {/* Actions + avatar */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {children}

            <div className="relative ml-1">
              <UserButton
                appearance={{
                  elements: {
                    avatarBox: "h-8 w-8 rounded-full",
                  },
                }}
                signInUrl="/"
              />
              <div className="absolute inset-0 flex items-center justify-center rounded-full bg-zinc-800 border-2 border-zinc-700 pointer-events-none overflow-hidden shadow-sm">
                {userAvatar ? (
                  <img src={getImageUrl(userAvatar, 64)} alt="" className="h-full w-full object-cover" />
                ) : (
                  <IconUser className="h-4 w-4 text-zinc-400" />
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Slug edit dialog */}
      {editingSlug && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => !slugSaving && setEditingSlug(false)}
            aria-hidden="true"
          />
          <div
            ref={slugDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="slug-edit-title"
            onKeyDown={handleSlugDialogKeyDown}
            className="relative z-10 w-full max-w-md mx-4 rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl overflow-hidden animate-fade-in"
          >
            <div className="px-6 py-5 border-b border-zinc-800/60">
              <h2 id="slug-edit-title" className="text-lg font-semibold text-white">Sayfa URL&apos;sini Düzenle</h2>
              <p className="text-xs text-zinc-500 mt-1">
                Sayfanın erişilebilir olacağı adresi değiştir
              </p>
            </div>

            <div className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-zinc-300">URL</label>
                <div className="flex items-center gap-0 rounded-xl border border-zinc-700 bg-zinc-800 overflow-hidden focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20 transition-all">
                  <span className="pl-4 text-sm text-zinc-500 select-none shrink-0">tikla.to/</span>
                  <input
                    type="text"
                    value={slugValue}
                    onChange={(e) => setSlugValue(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                    className="flex-1 bg-transparent py-2.5 pr-4 text-sm text-white placeholder:text-zinc-500 focus:outline-none"
                    autoFocus={!isMobile}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleSlugSave();
                      if (e.key === "Escape") setEditingSlug(false);
                    }}
                  />
                </div>
                <p className="text-[11px] text-zinc-500">Sadece küçük harf, rakam ve tire kullanılabilir</p>
              </div>

              {slugError && (
                <p className="text-sm text-[var(--color-danger-text)] bg-[var(--color-danger-light)] rounded-lg px-3 py-2">{slugError}</p>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => setEditingSlug(false)}
                  disabled={slugSaving}
                  className="flex-1 rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-700 transition-colors"
                >
                  İptal
                </button>
                <button
                  onClick={handleSlugSave}
                  disabled={slugSaving || !slugValue.trim()}
                  className="flex-1 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {slugSaving ? (
                    <>
                      <IconLoader2 className="h-4 w-4 animate-spin" />
                      Kaydediliyor...
                    </>
                  ) : (
                    "Kaydet"
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
