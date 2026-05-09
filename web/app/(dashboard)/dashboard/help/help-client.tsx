"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconSearch,
  IconBook,
  IconMessage,
  IconChevronDown,
  IconPalette,
  IconLink,
  IconChartBar,
  IconCreditCard,
  IconShield,
  IconSettings,
  IconSparkles,
  IconUsers,
  IconSend,
  IconCircleCheck,
  IconClock,
  IconMessageCircle,
  IconArrowLeft,
  IconTicket,
  IconCircleX,
  IconBuilding,
  IconMusic,
  IconMapPin,
  IconCalendar,
  IconCode,
  IconGlobe,
  IconEye,
  IconTypography,
  IconInbox,
  IconActivity,
  IconExternalLink,
  IconHelpCircle,
  IconLifebuoy,
  IconX,
} from "@tabler/icons-react";
import { cn } from "@/lib/utils";
import { authFetch } from "@/lib/utils/auth-fetch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

// ─── Types ───

interface TicketType {
  id: string;
  subject: string;
  status: "open" | "answered" | "closed";
  createdAt: string;
  updatedAt: string;
}

interface MessageType {
  id: string;
  ticketId: string;
  senderId: string;
  isAdmin: boolean;
  message: string;
  createdAt: string;
}

// ─── FAQ Data ───

const helpTopics = [
  {
    icon: IconBook,
    title: "Dokümantasyon",
    description: "Tıkla özelliklerini nasıl kullanacağını öğren",
    action: "docs" as const,
    iconColor: "text-zinc-400",
  },
  {
    icon: IconMessage,
    title: "Canlı Destek",
    description: "Destek ekibimizle canlı sohbet et",
    action: "chat" as const,
    iconColor: "text-zinc-400",
  },
];

const faqCategories = [
  {
    category: "Profil & Bağlantılar",
    icon: IconLink,
    items: [
      {
        question: "Profilimi nasıl özelleştirebilirim?",
        answer:
          "Benim Tıklam sayfasından ana sayfanızı seçin ve Düzenle butonuna tıklayın. Profil editöründe adınızı, biyografinizi ve profil fotoğrafınızı düzenleyebilirsiniz. Sağ taraftaki telefon önizlemesinde değişiklikleri anında görebilirsiniz.",
        icon: IconPalette,
      },
      {
        question: "Bağlantı nasıl eklerim?",
        answer:
          "Profil editöründe Bağlantılar bölümündeki \"+ Bağlantı\" butonuna tıklayın. Başlık ve URL girin, kaydedin. Müzik, harita, etkinlik gibi özel içerikler için \"+ Diğer\" menüsünü kullanabilirsiniz.",
        icon: IconLink,
      },
      {
        question: "Bağlantılarımı nasıl sıralarım?",
        answer:
          "Profil editöründe her bağlantının sol tarafındaki sürükleme tutamacını (⠿) kullanarak sıralayabilirsiniz. Değişiklikler otomatik kaydedilir.",
        icon: IconLink,
      },
      {
        question: "Sosyal medya ikonlarımı nasıl eklerim?",
        answer:
          "Profil editöründeki Platformlar bölümünden \"Yönet\" butonuna tıklayın. Instagram, IconX, YouTube, TikTok gibi platformlarınızın URL'lerini ekleyebilirsiniz. İkonlar profilinizde otomatik görünür.",
        icon: IconUsers,
      },
      {
        question: "Deep Link nedir?",
        answer:
          "Deep Link, paylaştığınız URL'lerin tarayıcı yerine doğrudan ilgili uygulamada açılmasını sağlar. Örneğin bir YouTube linki, YouTube uygulamasında açılır. Bu özellik tüm planlarda ücretsiz olarak kullanılabilir.",
        icon: IconExternalLink,
      },
      {
        question: "Akıllı Müzik Bağlantısı nasıl çalışır?",
        answer:
          "Tek bir müzik bağlantısı ile Spotify, Apple IconMusic, YouTube IconMusic ve diğer platformları destekler. Ziyaretçiler tercih ettikleri platformu seçerek müziği dinleyebilir. Profil editöründe \"+ Diğer\" > Müzik Bağlantısı ile ekleyin.",
        icon: IconMusic,
      },
    ],
  },
  {
    category: "Görünüm & Tema",
    icon: IconPalette,
    items: [
      {
        question: "Temamı nasıl değiştirebilirim?",
        answer:
          "Profil editörünün sağ üstündeki \"Tasarım\" butonuna tıklayın. Temalar, renkler, buton stilleri ve yazı tipleri arasından seçim yapabilirsiniz. Değişiklikler telefon önizlemesinde anında görünür.",
        icon: IconPalette,
      },
      {
        question: "Buton stillerini değiştirebilir miyim?",
        answer:
          "Evet. Tasarım panelinde Yuvarlak, Hap, Kare gibi buton şekilleri ve Dolu, Çerçeve, Gölge gibi stiller arasından seçim yapabilirsiniz.",
        icon: IconSettings,
      },
      {
        question: "'Powered by Tıkla' yazısını gizleyebilir miyim?",
        answer:
          "Evet, Pro ve İşletme planlarında bu yazıyı gizleyebilirsiniz. Ayarlar > Marka Görünürlüğü bölümünden kapatabilirsiniz.",
        icon: IconEye,
      },
      {
        question: "Özel CSS kullanabilir miyim?",
        answer:
          "Evet, İşletme planında özel CSS desteği mevcuttur. Profilinize tamamen özel stiller ekleyebilirsiniz.",
        icon: IconCode,
      },
    ],
  },
  {
    category: "Analitik",
    icon: IconChartBar,
    items: [
      {
        question: "Analitik verilerimi nasıl görüntülerim?",
        answer:
          "Sol menüden Analitik sayfasına gidin. Tekil ziyaretçi sayısı, bağlantı tıklamaları, ülke dağılımı, cihaz türleri ve trafik kaynaklarını görebilirsiniz. Tarih aralığını sağ üstteki seçiciden değiştirebilirsiniz.",
        icon: IconChartBar,
      },
      {
        question: "Analitik verileri ne kadar geriye gidiyor?",
        answer:
          "Ücretsiz planda son 7 gün, Pro planda 90 gün, İşletme planında 365 gün geriye gidebilirsiniz.",
        icon: IconChartBar,
      },
    ],
  },
  {
    category: "Abonelik & Ödeme",
    icon: IconCreditCard,
    items: [
      {
        question: "Pro plana nasıl geçerim?",
        answer:
          "Sol menüden Abonelik sayfasına gidin. Aylık veya yıllık ödeme seçeneği mevcuttur — yıllık planda %20 indirim uygulanır. 14 gün ücretsiz deneme ile başlayabilirsiniz.",
        icon: IconCreditCard,
      },
      {
        question: "Aboneliğimi nasıl iptal ederim?",
        answer:
          "Abonelik sayfasında mevcut planınızın altındaki \"Aboneliği iptal et\" linkine tıklayın. İptal sonrası dönem sonuna kadar tüm özellikleriniz aktif kalır.",
        icon: IconCreditCard,
      },
    ],
  },
  {
    category: "Hesap",
    icon: IconShield,
    items: [
      {
        question: "Kullanıcı adımı değiştirebilir miyim?",
        answer:
          "Evet. Benim Tıklam sayfasında profil URL'nizin yanındaki kalem ikonuna tıklayarak slug'ınızı değiştirebilirsiniz. Profil URL'niz otomatik güncellenir.",
        icon: IconSettings,
      },
      {
        question: "Hesabımı nasıl silebilirim?",
        answer:
          "Ayarlar sayfasının en altındaki \"Hesabı Sil\" bölümünden hesabınızı silebilirsiniz. Bu işlem geri alınamaz — tüm sayfalarınız, bağlantılarınız ve verileriniz kalıcı olarak silinir.",
        icon: IconShield,
      },
    ],
  },
];

// ─── Status helpers ───

const statusConfig = {
  open: { label: "Bekliyor", color: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20", icon: IconClock },
  answered: { label: "Yanıtlandı", color: "bg-green-500/10 text-green-400 border-green-500/20", icon: IconCircleCheck },
  closed: { label: "Kapatıldı", color: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20", icon: IconCircleX },
};

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const fadeItem = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

// ─── Component ───

export function HelpClient({ userEmail }: { userEmail: string; userId: string }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [showContactForm, setShowContactForm] = useState(false);
  const [contactSubject, setContactSubject] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sent, setSent] = useState(false);

  // IconTicket state
  const [showTickets, setShowTickets] = useState(false);
  const [tickets, setTickets] = useState<TicketType[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<TicketType | null>(null);
  const [ticketMessages, setTicketMessages] = useState<MessageType[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const faqSectionRef = useRef<HTMLDivElement>(null);

  const fetchTickets = useCallback(async () => {
    setLoadingTickets(true);
    try {
      const res = await authFetch("/api/support-tickets");
      if (res.ok) {
        const data = await res.json();
        setTickets(data);
      }
    } catch {
      // ignore
    } finally {
      setLoadingTickets(false);
    }
  }, []);

  const fetchTicketMessages = useCallback(async (ticketId: string) => {
    setLoadingMessages(true);
    try {
      const res = await authFetch(`/api/support-tickets/${ticketId}`);
      if (res.ok) {
        const data = await res.json();
        setSelectedTicket(data.ticket);
        setTicketMessages(data.messages);
      }
    } catch {
      // ignore
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    if (showTickets) {
      fetchTickets();
    }
  }, [showTickets, fetchTickets]);

  const toggleItem = (question: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(question)) {
        next.delete(question);
      } else {
        next.add(question);
      }
      return next;
    });
  };

  const filteredCategories = faqCategories
    .map((cat) => ({
      ...cat,
      items: cat.items.filter(
        (item) =>
          item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
          item.answer.toLowerCase().includes(searchQuery.toLowerCase())
      ),
    }))
    .filter((cat) => {
      if (searchQuery) return cat.items.length > 0;
      if (activeCategory) return cat.category === activeCategory;
      return true;
    });

  const totalResults = filteredCategories.reduce((sum, cat) => sum + cat.items.length, 0);

  const handleTopicClick = (action: string) => {
    if (action === "docs") {
      setActiveCategory(null);
      setSearchQuery("");
      faqSectionRef.current?.scrollIntoView({ behavior: "smooth" });
    } else if (action === "chat") {
      setShowContactForm(true);
      setContactSubject("Canlı Destek Talebi");
    }
  };

  const handleSendContact = async () => {
    if (!contactSubject.trim() || !contactMessage.trim()) return;
    setIsSending(true);
    try {
      const res = await authFetch("/api/support-tickets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subject: contactSubject,
          message: contactMessage,
        }),
      });
      if (res.ok) {
        setSent(true);
        setTimeout(() => {
          setSent(false);
          setShowContactForm(false);
          setContactSubject("");
          setContactMessage("");
        }, 3000);
      }
    } catch {
      // ignore
    } finally {
      setIsSending(false);
    }
  };

  const handleReply = async () => {
    if (!replyText.trim() || !selectedTicket) return;
    setSendingReply(true);
    try {
      const res = await authFetch(`/api/support-tickets/${selectedTicket.id}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: replyText }),
      });
      if (res.ok) {
        setReplyText("");
        fetchTicketMessages(selectedTicket.id);
      }
    } catch {
      // ignore
    } finally {
      setSendingReply(false);
    }
  };

  const openCount = tickets.filter((t) => t.status === "open").length;
  const answeredCount = tickets.filter((t) => t.status === "answered").length;

  // ─── IconTicket Detail View ───
  if (selectedTicket) {
    const cfg = statusConfig[selectedTicket.status];
    const StatusIcon = cfg.icon;
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-6"
      >
        <button
          onClick={() => { setSelectedTicket(null); setTicketMessages([]); }}
          className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors group"
        >
          <IconArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
          Destek Taleplerim
        </button>

        <div className="rounded-2xl border border-white/6 bg-zinc-900/80 overflow-hidden">
          {/* IconTicket header */}
          <div className="relative p-6 border-b border-white/4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold text-white">{selectedTicket.subject}</h2>
                <p className="text-xs text-zinc-500 mt-1.5">
                  {new Date(selectedTicket.createdAt).toLocaleDateString("tr-TR", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <span className={cn("flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium shrink-0", cfg.color)}>
                <StatusIcon className="h-3.5 w-3.5" />
                {cfg.label}
              </span>
            </div>
          </div>

          {/* Messages */}
          <div className="p-6">
            {loadingMessages ? (
              <div className="flex justify-center py-12">
                <div className="h-7 w-7 animate-spin rounded-full border-2 border-zinc-700 border-t-brand-500" />
              </div>
            ) : (
              <div className="space-y-4 mb-6">
                {ticketMessages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "rounded-xl p-4",
                      msg.isAdmin
                        ? "bg-brand-500/[0.08] border border-brand-500/15 ml-6"
                        : "bg-white/4 border border-white/4 mr-6"
                    )}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className={cn(
                        "h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-bold",
                        msg.isAdmin
                          ? "bg-brand-500/20 text-brand-400"
                          : "bg-zinc-700 text-zinc-300"
                      )}>
                        {msg.isAdmin ? "T" : "S"}
                      </div>
                      <span className={cn(
                        "text-xs font-semibold",
                        msg.isAdmin ? "text-brand-400" : "text-zinc-300"
                      )}>
                        {msg.isAdmin ? "Destek Ekibi" : "Sen"}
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
                    <p className="text-sm text-zinc-300 whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                  </motion.div>
                ))}
              </div>
            )}

            {/* Reply form */}
            {selectedTicket.status !== "closed" && (
              <div className="border-t border-white/4 pt-5">
                <textarea
                  rows={3}
                  placeholder="Yanıtını yaz..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="w-full rounded-xl border border-white/6 bg-white/4 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-colors resize-none"
                />
                <div className="flex justify-end mt-3">
                  <Button
                    size="sm"
                    className="gap-2"
                    onClick={handleReply}
                    disabled={!replyText.trim() || sendingReply}
                    isLoading={sendingReply}
                  >
                    <IconSend className="h-3.5 w-3.5" />
                    Yanıt Gönder
                  </Button>
                </div>
              </div>
            )}

            {selectedTicket.status === "closed" && (
              <div className="border-t border-white/4 pt-5 text-center">
                <div className="inline-flex items-center gap-2 rounded-full bg-zinc-800/60 px-4 py-2 text-xs text-zinc-500">
                  <IconCircleX className="h-3.5 w-3.5" />
                  Bu destek talebi kapatılmıştır
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    );
  }

  // ─── IconTicket List View ───
  if (showTickets) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="p-4 sm:p-6 lg:p-8 max-w-3xl mx-auto space-y-6"
      >
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowTickets(false)}
            className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors group"
          >
            <IconArrowLeft className="h-4 w-4 group-hover:-translate-x-0.5 transition-transform" />
            Yardım Merkezi
          </button>
          <Button
            size="sm"
            className="gap-1.5"
            onClick={() => { setShowTickets(false); setShowContactForm(true); }}
          >
            <IconSend className="h-3.5 w-3.5" />
            Yeni Talep
          </Button>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-white">Destek Taleplerim</h1>
          <p className="text-sm text-zinc-500 mt-1">
            Gönderdiğin destek taleplerini ve yanıtları takip et.
          </p>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "Bekliyor", count: openCount, color: "text-yellow-400", bg: "bg-yellow-500/[0.06]", border: "border-yellow-500/10" },
            { label: "Yanıtlandı", count: answeredCount, color: "text-emerald-400", bg: "bg-emerald-500/[0.06]", border: "border-emerald-500/10" },
            { label: "Toplam", count: tickets.length, color: "text-zinc-300", bg: "bg-white/4", border: "border-white/4" },
          ].map((s) => (
            <div key={s.label} className={cn("rounded-xl border p-4 text-center", s.bg, s.border)}>
              <p className={cn("text-2xl font-bold", s.color)}>{s.count}</p>
              <p className="text-xs text-zinc-500 mt-1">{s.label}</p>
            </div>
          ))}
        </div>

        {loadingTickets ? (
          <div className="flex justify-center py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-700 border-t-brand-500" />
          </div>
        ) : tickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 rounded-2xl border border-dashed border-white/6 bg-white/4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800/80 mb-4">
              <IconTicket className="h-7 w-7 text-zinc-600" />
            </div>
            <p className="text-sm text-zinc-400 font-medium">Henüz destek talebi yok</p>
            <p className="text-xs text-zinc-600 mt-1">Yeni bir talep oluşturarak başla</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tickets.map((ticket) => {
              const cfg = statusConfig[ticket.status];
              const StatusIcon = cfg.icon;
              return (
                <motion.button
                  key={ticket.id}
                  whileHover={{ x: 2 }}
                  onClick={() => fetchTicketMessages(ticket.id)}
                  className="w-full rounded-xl border border-white/4 bg-zinc-900/80 p-4 hover:bg-zinc-800/70 hover:border-white/6 transition-all text-left group"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0 mr-3">
                      <h3 className="text-sm font-medium text-white truncate group-hover:text-brand-400 transition-colors">{ticket.subject}</h3>
                      <p className="text-xs text-zinc-500 mt-1">
                        {new Date(ticket.updatedAt).toLocaleDateString("tr-TR", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                    <span className={cn("flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium shrink-0", cfg.color)}>
                      <StatusIcon className="h-3 w-3" />
                      {cfg.label}
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}
      </motion.div>
    );
  }

  // ─── Main Help View ───
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="p-4 sm:p-6 lg:p-8 max-w-4xl mx-auto space-y-8"
    >
      {/* Hero */}
      <motion.div variants={fadeItem} className="pt-2 pb-2">
        <h1 className="text-2xl font-bold text-white">
          Nasıl yardımcı olabiliriz? 💬
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Sorununu ara veya destek ekibimize ulaş.
        </p>

        {/* IconSearch */}
        <div className="relative max-w-lg mx-auto mt-6">
          <IconSearch className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Sorununu ara..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-2xl border border-white/6 bg-white/4 py-3.5 pl-12 pr-4 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-all shadow-sm"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors"
            >
              <IconX className="h-4 w-4" />
            </button>
          )}
        </div>
        {searchQuery && (
          <p className="text-xs text-zinc-500 mt-2">
            {totalResults} sonuç bulundu
          </p>
        )}
      </motion.div>

      {/* Support channels + My Tickets */}
      <motion.div variants={fadeItem} className="grid gap-3 sm:grid-cols-3">
        {helpTopics.map((topic) => (
          <button
            key={topic.title}
            onClick={() => handleTopicClick(topic.action)}
            className="flex items-center gap-3 rounded-xl border border-white/6 bg-zinc-900/60 p-4 hover:border-white/10 hover:bg-zinc-900 transition-all text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/6 shrink-0">
              <topic.icon className={cn("h-4 w-4", topic.iconColor)} />
            </div>
            <div>
              <h3 className="text-sm font-medium text-white">{topic.title}</h3>
              <p className="text-[10px] text-zinc-500">{topic.description}</p>
            </div>
          </button>
        ))}
        <button
          onClick={() => setShowTickets(true)}
          className="flex items-center gap-3 rounded-xl border border-white/6 bg-zinc-900/60 p-4 hover:border-white/10 hover:bg-zinc-900 transition-all text-left"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500/10 shrink-0">
            <IconMessageCircle className="h-4 w-4 text-brand-400" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-white">Destek Taleplerim</h3>
            <p className="text-[10px] text-zinc-500">Taleplerini görüntüle ve takip et</p>
          </div>
        </button>
      </motion.div>

      {/* Contact form */}
      <AnimatePresence>
        {showContactForm && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-2xl border border-white/6 bg-zinc-900/80 overflow-hidden">
              <div className="px-6 pt-6 pb-4 border-b border-white/4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/4">
                      <IconSend className="h-4.5 w-4.5 text-zinc-400" />
                    </div>
                    <div>
                      <h2 className="text-base font-semibold text-white">Destek Talebi Gönder</h2>
                      <p className="text-xs text-zinc-500">En kısa sürede yanıtlayacağız</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setShowContactForm(false)}
                    className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:text-white hover:bg-white/6 transition-all"
                  >
                    <IconX className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="p-6">
                {sent ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center py-10"
                  >
                    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 ring-1 ring-emerald-500/20 mb-4">
                      <IconCircleCheck className="h-7 w-7 text-emerald-400" />
                    </div>
                    <p className="text-base font-semibold text-white">Talebin oluşturuldu!</p>
                    <p className="text-xs text-zinc-500 mt-1.5">
                      Yanıtları &quot;Destek Taleplerim&quot; bölümünden takip edebilirsin.
                    </p>
                  </motion.div>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">E-posta</label>
                      <input
                        type="email"
                        value={userEmail}
                        disabled
                        className="w-full rounded-xl border border-white/4 bg-white/4 px-4 py-2.5 text-sm text-zinc-500 cursor-not-allowed"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Konu</label>
                      <input
                        type="text"
                        placeholder="Sorununu kısaca açıkla"
                        value={contactSubject}
                        onChange={(e) => setContactSubject(e.target.value)}
                        className="w-full rounded-xl border border-white/6 bg-white/4 px-4 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-all"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Mesaj</label>
                      <textarea
                        rows={5}
                        placeholder="Sorununu detaylı açıkla..."
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        className="w-full rounded-xl border border-white/6 bg-white/4 px-4 py-3 text-sm text-white placeholder:text-zinc-500 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-all resize-none"
                      />
                    </div>
                    <Button
                      className="w-full gap-2"
                      onClick={handleSendContact}
                      disabled={!contactSubject.trim() || !contactMessage.trim() || isSending}
                      isLoading={isSending}
                    >
                      <IconSend className="h-4 w-4" />
                      Destek Talebi Oluştur
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Category tabs */}
      {!searchQuery && (
        <motion.div variants={fadeItem} className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory(null)}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-medium transition-all duration-200",
              activeCategory === null
                ? "bg-white text-zinc-900 shadow-sm"
                : "bg-white/4 text-zinc-400 hover:bg-white/6 hover:text-zinc-200"
            )}
          >
            Tümü
          </button>
          {faqCategories.map((cat) => (
            <button
              key={cat.category}
              onClick={() => setActiveCategory(activeCategory === cat.category ? null : cat.category)}
              className={cn(
                "flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium transition-all duration-200",
                activeCategory === cat.category
                  ? "bg-white text-zinc-900 shadow-sm"
                  : "bg-white/4 text-zinc-400 hover:bg-white/6 hover:text-zinc-200"
              )}
            >
              <cat.icon className="h-3.5 w-3.5" />
              {cat.category}
            </button>
          ))}
        </motion.div>
      )}

      {/* FAQ sections */}
      <div ref={faqSectionRef} className="space-y-8">
        {filteredCategories.map((cat) => (
          <motion.div key={cat.category} variants={fadeItem}>
            <div className="flex items-center gap-2.5 mb-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/4">
                <cat.icon className="h-3.5 w-3.5 text-zinc-400" />
              </div>
              <h2 className="text-sm font-semibold text-zinc-300 tracking-wide">
                {cat.category}
              </h2>
              <Badge variant="default" className="text-[10px]">{cat.items.length}</Badge>
            </div>
            <div className="space-y-2">
              {cat.items.map((faqItem) => (
                <div
                  key={faqItem.question}
                  className={cn(
                    "rounded-xl border bg-zinc-900/60 overflow-hidden transition-all",
                    expandedItems.has(faqItem.question)
                      ? "border-white/6 bg-zinc-900"
                      : "border-white/4 hover:border-white/6"
                  )}
                >
                  <button
                    onClick={() => toggleItem(faqItem.question)}
                    className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-white/4 transition-colors"
                  >
                    <div className={cn(
                      "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors",
                      expandedItems.has(faqItem.question) ? "bg-brand-500/10" : "bg-white/4"
                    )}>
                      <faqItem.icon className={cn(
                        "h-4 w-4 transition-colors",
                        expandedItems.has(faqItem.question) ? "text-brand-400" : "text-zinc-500"
                      )} />
                    </div>
                    <span className="flex-1 text-sm font-medium text-white">{faqItem.question}</span>
                    <IconChevronDown
                      className={cn(
                        "h-4 w-4 text-zinc-500 shrink-0 transition-transform duration-200",
                        expandedItems.has(faqItem.question) && "rotate-180 text-zinc-300"
                      )}
                    />
                  </button>
                  <AnimatePresence>
                    {expandedItems.has(faqItem.question) && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="px-4 pb-4 pl-15">
                          <p className="text-sm text-zinc-400 leading-relaxed">{faqItem.answer}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </motion.div>
        ))}

        {filteredCategories.length === 0 && searchQuery && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-16 rounded-2xl border border-dashed border-white/6 bg-white/4"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800/80 mb-4">
              <IconHelpCircle className="h-7 w-7 text-zinc-600" />
            </div>
            <p className="text-sm text-zinc-400 font-medium">
              &quot;{searchQuery}&quot; ile sonuç bulunamadı
            </p>
            <p className="text-xs text-zinc-600 mt-1.5">
              Farklı anahtar kelimelerle dene veya destek ekibimize ulaş
            </p>
            <Button
              variant="secondary"
              size="sm"
              className="mt-4 gap-1.5"
              onClick={() => setShowContactForm(true)}
            >
              <IconMessage className="h-3.5 w-3.5" />
              Destek Talebi Oluştur
            </Button>
          </motion.div>
        )}
      </div>

      {/* Bottom CTA */}
      <motion.div variants={fadeItem}>
        <div className="rounded-2xl border border-white/6 bg-zinc-900/80 p-8 sm:p-10 text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/4 mb-4">
            <IconLifebuoy className="h-6 w-6 text-zinc-400" />
          </div>
            <h3 className="text-lg font-semibold text-white mb-2">Aradığını bulamadın mı?</h3>
            <p className="text-sm text-zinc-400 mb-5 max-w-sm mx-auto">
              Destek ekibimiz sana yardımcı olmak için hazır. Genellikle 24 saat içinde yanıt veriyoruz.
            </p>
            <Button
              className="gap-2"
              onClick={() => setShowContactForm(true)}
            >
              <IconSend className="h-4 w-4" />
              Destek Talebi Oluştur
            </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
