"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  IconArrowLeft,
  IconMessageCircle,
  IconClock,
  IconCircleCheck,
  IconCircleX,
  IconSend,
  IconUser,
  IconShield,
  IconChevronRight,
  IconTicket,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";

// ─── Types ───

interface AdminTicket {
  id: string;
  subject: string;
  status: "open" | "answered" | "closed";
  createdAt: string;
  updatedAt: string;
  userId: string;
  username: string | null;
  displayName: string | null;
  email: string | null;
  messageCount: number;
}

interface TicketDetail {
  id: string;
  subject: string;
  status: "open" | "answered" | "closed";
  createdAt: string;
  updatedAt: string;
  userId: string;
  username: string | null;
  displayName: string | null;
  email: string | null;
  avatarUrl: string | null;
}

interface MessageType {
  id: string;
  ticketId: string;
  senderId: string;
  isAdmin: boolean;
  message: string;
  createdAt: string;
}

// ─── Status config ───

const statusConfig = {
  open: { label: "Bekliyor", color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20", icon: IconClock },
  answered: { label: "Yanıtlandı", color: "bg-green-500/10 text-green-400 border-green-500/20", icon: IconCircleCheck },
  closed: { label: "Kapatıldı", color: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20", icon: IconCircleX },
};

type StatusFilter = "all" | "open" | "answered" | "closed";

export default function AdminSupportPage() {
  const [tickets, setTickets] = useState<AdminTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<StatusFilter>("all");

  // Detail state
  const [selectedTicket, setSelectedTicket] = useState<TicketDetail | null>(null);
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  const fetchTickets = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/support-tickets");
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const openTicket = async (ticketId: string) => {
    setLoadingDetail(true);
    try {
      const res = await fetch(`/api/admin/support-tickets/${ticketId}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedTicket(data.ticket);
        setMessages(data.messages);
      }
    } catch {
      // ignore
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleReply = async () => {
    if (!replyText.trim() || !selectedTicket) return;
    setSendingReply(true);
    try {
      const res = await fetch(`/api/admin/support-tickets/${selectedTicket.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: replyText }),
      });
      if (res.ok) {
        setReplyText("");
        // Refresh messages
        openTicket(selectedTicket.id);
        // Update list
        fetchTickets();
      }
    } catch {
      // ignore
    } finally {
      setSendingReply(false);
    }
  };

  const handleStatusChange = async (status: "open" | "answered" | "closed") => {
    if (!selectedTicket) return;
    try {
      const res = await fetch(`/api/admin/support-tickets/${selectedTicket.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        setSelectedTicket({ ...selectedTicket, status });
        fetchTickets();
      }
    } catch {
      // ignore
    }
  };

  const filteredTickets = filter === "all" ? tickets : tickets.filter((t) => t.status === filter);
  const openCount = tickets.filter((t) => t.status === "open").length;
  const answeredCount = tickets.filter((t) => t.status === "answered").length;
  const closedCount = tickets.filter((t) => t.status === "closed").length;

  // ─── IconTicket Detail ───
  if (selectedTicket) {
    const cfg = statusConfig[selectedTicket.status];
    const StatusIcon = cfg.icon;

    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => { setSelectedTicket(null); setMessages([]); setReplyText(""); }}
          className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors mb-6"
        >
          <IconArrowLeft className="h-4 w-4" />
          Destek Talepleri
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Messages column */}
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl border border-white/5 bg-zinc-900 p-6">
              <h2 className="text-lg font-semibold text-white mb-1">{selectedTicket.subject}</h2>
              <p className="text-xs text-zinc-500">
                {new Date(selectedTicket.createdAt).toLocaleDateString("tr-TR", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>

            {loadingDetail ? (
              <div className="flex justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-brand-500" />
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      "rounded-xl p-4",
                      msg.isAdmin
                        ? "bg-brand-500/10 border border-brand-500/20 ml-8"
                        : "bg-white/5 border border-white/5 mr-8"
                    )}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className={cn(
                        "flex h-5 w-5 items-center justify-center rounded-full",
                        msg.isAdmin ? "bg-brand-500/20" : "bg-white/10"
                      )}>
                        {msg.isAdmin ? (
                          <IconShield className="h-3 w-3 text-brand-400" />
                        ) : (
                          <IconUser className="h-3 w-3 text-zinc-400" />
                        )}
                      </div>
                      <span className={cn(
                        "text-xs font-semibold",
                        msg.isAdmin ? "text-brand-400" : "text-zinc-300"
                      )}>
                        {msg.isAdmin ? "Admin" : (selectedTicket.displayName || selectedTicket.username || "Kullanıcı")}
                      </span>
                      <span className="text-xs text-zinc-600">
                        {new Date(msg.createdAt).toLocaleDateString("tr-TR", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-300 whitespace-pre-wrap">{msg.message}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Reply form */}
            {selectedTicket.status !== "closed" && (
              <div className="rounded-2xl border border-white/5 bg-zinc-900 p-4">
                <textarea
                  rows={4}
                  placeholder="Yanıtınızı yazın..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-colors resize-none"
                />
                <div className="flex justify-end mt-3">
                  <button
                    onClick={handleReply}
                    disabled={!replyText.trim() || sendingReply}
                    className="flex items-center gap-2 rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <IconSend className="h-4 w-4" />
                    {sendingReply ? "Gönderiliyor..." : "Yanıt Gönder"}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* IconTicket info */}
            <div className="rounded-2xl border border-white/5 bg-zinc-900 p-5 space-y-4">
              <h3 className="text-sm font-semibold text-zinc-400">Talep Bilgisi</h3>

              <div>
                <p className="text-xs text-zinc-500 mb-1">Durum</p>
                <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium", cfg.color)}>
                  <StatusIcon className="h-3 w-3" />
                  {cfg.label}
                </span>
              </div>

              <div>
                <p className="text-xs text-zinc-500 mb-1">Kullanıcı</p>
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400">
                    {(selectedTicket.displayName || selectedTicket.username || "?").charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">{selectedTicket.displayName || selectedTicket.username}</p>
                    <p className="text-xs text-zinc-500">{selectedTicket.email}</p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-xs text-zinc-500 mb-1">Oluşturulma</p>
                <p className="text-sm text-zinc-300">
                  {new Date(selectedTicket.createdAt).toLocaleDateString("tr-TR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>

              <div>
                <p className="text-xs text-zinc-500 mb-1">Son Güncelleme</p>
                <p className="text-sm text-zinc-300">
                  {new Date(selectedTicket.updatedAt).toLocaleDateString("tr-TR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="rounded-2xl border border-white/5 bg-zinc-900 p-5 space-y-3">
              <h3 className="text-sm font-semibold text-zinc-400">İşlemler</h3>
              {selectedTicket.status !== "closed" && (
                <button
                  onClick={() => handleStatusChange("closed")}
                  className="w-full flex items-center gap-2 rounded-xl bg-red-500/10 border border-red-500/20 px-4 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/20 transition-colors"
                >
                  <IconCircleX className="h-4 w-4" />
                  Talebi Kapat
                </button>
              )}
              {selectedTicket.status === "closed" && (
                <button
                  onClick={() => handleStatusChange("open")}
                  className="w-full flex items-center gap-2 rounded-xl bg-yellow-500/10 border border-yellow-500/20 px-4 py-2.5 text-sm font-medium text-yellow-400 hover:bg-yellow-500/20 transition-colors"
                >
                  <IconClock className="h-4 w-4" />
                  Talebi Yeniden Aç
                </button>
              )}
              <Link
                href={`/tpanel/studio/users/${selectedTicket.userId}`}
                className="w-full flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-4 py-2.5 text-sm font-medium text-zinc-300 hover:bg-white/10 transition-colors"
              >
                <IconUser className="h-4 w-4" />
                Kullanıcı Profilini Gör
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── IconTicket List ───
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600">
            <IconMessageCircle className="h-5 w-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">Destek Talepleri</h1>
            <p className="text-xs text-zinc-500">Kullanıcı destek taleplerini yönetin</p>
          </div>
        </div>
        <Link
          href="/tpanel/studio"
          className="rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-sm font-medium text-zinc-300 hover:bg-white/10 transition-colors"
        >
          Dashboard
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <button
          onClick={() => setFilter("all")}
          className={cn(
            "rounded-xl border p-4 text-center transition-colors",
            filter === "all"
              ? "border-brand-500/30 bg-brand-500/10"
              : "border-white/5 bg-zinc-900 hover:bg-zinc-800"
          )}
        >
          <p className="text-2xl font-bold text-white">{tickets.length}</p>
          <p className="text-xs text-zinc-500 mt-1">Toplam</p>
        </button>
        <button
          onClick={() => setFilter("open")}
          className={cn(
            "rounded-xl border p-4 text-center transition-colors",
            filter === "open"
              ? "border-yellow-500/30 bg-yellow-500/10"
              : "border-white/5 bg-zinc-900 hover:bg-zinc-800"
          )}
        >
          <p className="text-2xl font-bold text-yellow-400">{openCount}</p>
          <p className="text-xs text-zinc-500 mt-1">Bekliyor</p>
        </button>
        <button
          onClick={() => setFilter("answered")}
          className={cn(
            "rounded-xl border p-4 text-center transition-colors",
            filter === "answered"
              ? "border-green-500/30 bg-green-500/10"
              : "border-white/5 bg-zinc-900 hover:bg-zinc-800"
          )}
        >
          <p className="text-2xl font-bold text-green-400">{answeredCount}</p>
          <p className="text-xs text-zinc-500 mt-1">Yanıtlandı</p>
        </button>
        <button
          onClick={() => setFilter("closed")}
          className={cn(
            "rounded-xl border p-4 text-center transition-colors",
            filter === "closed"
              ? "border-zinc-400/30 bg-zinc-500/10"
              : "border-white/5 bg-zinc-900 hover:bg-zinc-800"
          )}
        >
          <p className="text-2xl font-bold text-zinc-400">{closedCount}</p>
          <p className="text-xs text-zinc-500 mt-1">Kapatıldı</p>
        </button>
      </div>

      {/* IconTicket list */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-brand-500" />
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className="text-center py-16">
          <IconTicket className="mx-auto h-10 w-10 text-zinc-600 mb-3" />
          <p className="text-sm text-zinc-500">
            {filter === "all" ? "Henüz destek talebi bulunmuyor." : "Bu filtreye uygun talep yok."}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredTickets.map((ticket) => {
            const cfg = statusConfig[ticket.status];
            const StatusIcon = cfg.icon;
            return (
              <button
                key={ticket.id}
                onClick={() => openTicket(ticket.id)}
                className="w-full rounded-xl border border-white/5 bg-zinc-900 p-4 hover:bg-zinc-800/70 transition-colors text-left"
              >
                <div className="flex items-center gap-4">
                  <div className="h-9 w-9 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-zinc-400 shrink-0">
                    {(ticket.displayName || ticket.username || "?").charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <h3 className="text-sm font-medium text-white truncate">{ticket.subject}</h3>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <span>@{ticket.username}</span>
                      <span>·</span>
                      <span>{ticket.messageCount} mesaj</span>
                      <span>·</span>
                      <span>
                        {new Date(ticket.updatedAt).toLocaleDateString("tr-TR", {
                          day: "numeric",
                          month: "short",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                  <span className={cn("flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium shrink-0", cfg.color)}>
                    <StatusIcon className="h-3 w-3" />
                    {cfg.label}
                  </span>
                  <IconChevronRight className="h-4 w-4 text-zinc-600 shrink-0" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
