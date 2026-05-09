"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconSearch,
  IconMessage,
  IconChevronLeft,
  IconCircle,
  IconInbox,
  IconClock,
  IconArrowBackUp,
  IconCopy,
  IconCheck,
} from "@tabler/icons-react";
import { Header } from "@/components/dashboard/header";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  name: string;
  email: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  linkTitle: string | null;
  pageTitle: string | null;
  pageSlug: string | null;
}

function timeAgo(dateStr: string) {
  const now = new Date();
  const date = new Date(dateStr);
  const diff = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (diff < 60) return "Az önce";
  if (diff < 3600) return `${Math.floor(diff / 60)} dk önce`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} sa önce`;
  if (diff < 604800) return `${Math.floor(diff / 86400)} gün önce`;
  return date.toLocaleDateString("tr-TR");
}

function getInitials(name: string) {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w.charAt(0))
    .join("")
    .toUpperCase();
}

// Deterministic solid color from name — no gradients
function getAvatarStyle(name: string): React.CSSProperties {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = Math.abs(hash) % 360;
  return { backgroundColor: `hsl(${hue}, 35%, 40%)` };
}

export function MessagesClient({ messages: initialMessages }: { messages: Message[] }) {
  const [messages, setMessages] = useState(initialMessages);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const filtered = messages.filter(
    (m) =>
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.message.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const selected = messages.find((m) => m.id === selectedId) ?? null;
  const unreadCount = messages.filter((m) => !m.isRead).length;

  const handleSelect = (id: string) => {
    setSelectedId(id);
    const msg = messages.find((m) => m.id === id);
    if (msg && !msg.isRead) {
      setMessages((prev) => prev.map((m) => m.id === id ? { ...m, isRead: true } : m));
      fetch(`/api/messages/${id}/read`, { method: "PATCH" }).catch(() => {});
    }
  };

  const handleCopyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {}
  };

  return (
    <div className="flex flex-col h-screen">
      <Header title="Mesajlar" />

      <div className="flex flex-1 overflow-hidden">
        {/* Left: Messages list */}
        <div
          className={cn(
            "w-full md:w-[380px] flex-shrink-0 border-r border-white/[0.04] flex flex-col bg-zinc-950",
            selectedId ? "hidden md:flex" : "flex"
          )}
        >
          {/* Title + IconSearch */}
          <div className="px-4 py-4 border-b border-white/[0.04]">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <h1 className="text-lg font-bold text-white">Mesajlar</h1>
                {unreadCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1.5 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </div>
              <span className="text-xs text-zinc-600">
                {messages.length} mesaj
              </span>
            </div>
            <div className="relative">
              <IconSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" />
              <input
                type="text"
                placeholder="Mesajlarda ara..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-white/6 bg-white/[0.03] py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-brand-500/50 focus:ring-1 focus:ring-brand-500/20 transition-all"
              />
            </div>
          </div>

          {/* Messages list */}
          <div className="flex-1 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full px-4 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800/80 border border-white/[0.04] mb-3">
                  {messages.length === 0 ? (
                    <IconInbox className="h-6 w-6 text-zinc-600" />
                  ) : (
                    <IconSearch className="h-6 w-6 text-zinc-600" />
                  )}
                </div>
                <p className="text-sm font-medium text-zinc-400">
                  {messages.length === 0
                    ? "Henüz mesaj yok"
                    : "Sonuç bulunamadı"}
                </p>
                {messages.length === 0 && (
                  <p className="text-xs text-zinc-600 mt-1 max-w-[200px]">
                    İletişim formundan gelen mesajlar burada görünecek
                  </p>
                )}
              </div>
            ) : (
              <div>
                {filtered.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => handleSelect(m.id)}
                    className={cn(
                      "w-full text-left px-4 py-3.5 border-b border-white/[0.03] transition-all hover:bg-white/[0.03]",
                      selectedId === m.id && "bg-white/[0.04] border-l-2 border-l-brand-500",
                      !m.isRead && selectedId !== m.id && "bg-brand-500/[0.03]",
                      m.isRead && selectedId !== m.id && "opacity-50 hover:opacity-70"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
                        style={getAvatarStyle(m.name)}
                      >
                        {getInitials(m.name)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          {!m.isRead && (
                            <IconCircle className="h-2 w-2 fill-brand-500 text-brand-500 shrink-0" />
                          )}
                          <span className={cn("text-sm font-medium truncate", m.isRead ? "text-zinc-400" : "text-white")}>
                            {m.name}
                          </span>
                          <span className="text-[10px] text-zinc-600 ml-auto shrink-0">
                            {timeAgo(m.createdAt)}
                          </span>
                        </div>
                        <p className={cn("text-xs truncate", m.isRead ? "text-zinc-600" : "text-zinc-400")}>
                          {m.message}
                        </p>
                        {(m.pageTitle || m.linkTitle) && (
                          <div className="flex items-center gap-1.5 mt-1">
                            {m.pageTitle && (
                              <span className="text-[10px] text-brand-400/70 bg-brand-500/10 rounded px-1.5 py-0.5">
                                {m.pageTitle}
                              </span>
                            )}
                            {m.linkTitle && (
                              <span className="text-[10px] text-zinc-600 bg-zinc-800/50 rounded px-1.5 py-0.5">
                                {m.linkTitle}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Message detail */}
        <div
          className={cn(
            "flex-1 flex flex-col bg-zinc-950",
            selectedId ? "flex" : "hidden md:flex"
          )}
        >
          <AnimatePresence mode="wait">
            {selected ? (
              <motion.div
                key={selected.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="flex flex-col h-full"
              >
                {/* Detail header */}
                <div className="flex items-center gap-3 px-5 py-4 border-b border-white/[0.04]">
                  <button
                    onClick={() => setSelectedId(null)}
                    className="md:hidden rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
                  >
                    <IconChevronLeft className="h-5 w-5" />
                  </button>

                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
                    style={getAvatarStyle(selected.name)}
                  >
                    {getInitials(selected.name)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h2 className="text-sm font-semibold text-white truncate">{selected.name}</h2>
                    <p className="text-xs text-zinc-500 truncate">{selected.email}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {selected.pageTitle && (
                      <span className="text-[11px] text-brand-400 bg-brand-500/10 border border-brand-500/20 rounded-lg px-2.5 py-1">
                        {selected.pageTitle}
                      </span>
                    )}
                    {selected.linkTitle && (
                      <span className="text-[11px] text-zinc-500 bg-zinc-800/80 border border-white/[0.04] rounded-lg px-2.5 py-1">
                        {selected.linkTitle}
                      </span>
                    )}
                  </div>
                </div>

                {/* Message content */}
                <div className="flex-1 overflow-y-auto p-5 sm:p-8">
                  <div className="max-w-2xl">
                    {/* Timestamp */}
                    <div className="flex items-center gap-2 mb-4">
                      <IconClock className="h-3 w-3 text-zinc-600" />
                      <p className="text-[11px] text-zinc-600">
                        {new Date(selected.createdAt).toLocaleString("tr-TR", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>

                    {/* Message bubble */}
                    <div className="rounded-2xl bg-zinc-900/80 border border-white/6 p-5">
                      <p className="text-sm text-zinc-200 whitespace-pre-wrap leading-relaxed">
                        {selected.message}
                      </p>
                    </div>

                    {/* IconArrowBackUp action — single row */}
                    <div className="mt-6 flex items-center gap-3">
                      <a
                        href={`mailto:${selected.email}`}
                        className="inline-flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-500 transition-colors shadow-sm"
                      >
                        <IconArrowBackUp className="h-4 w-4" />
                        Yanıtla
                      </a>
                      <button
                        onClick={() => handleCopyEmail(selected.email)}
                        className="inline-flex items-center gap-2 rounded-xl border border-white/6 bg-white/[0.03] px-4 py-2.5 text-sm text-zinc-400 hover:bg-white/6 hover:text-white transition-colors"
                      >
                        {copiedEmail ? (
                          <>
                            <IconCheck className="h-3.5 w-3.5 text-emerald-400" />
                            Kopyalandı
                          </>
                        ) : (
                          <>
                            <IconCopy className="h-3.5 w-3.5" />
                            {selected.email}
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex items-center justify-center"
              >
                <div className="text-center">
                  <p className="text-2xl mb-3">💬</p>
                  <h3 className="text-base font-semibold text-zinc-400 mb-1">Mesaj Seçin</h3>
                  <p className="text-sm text-zinc-600 max-w-[200px] mx-auto">
                    Okumak için sol taraftaki listeden bir mesaj seçin
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
