"use client";

import { useState } from "react";

interface ContactFormWidgetProps {
  linkId: string;
  title: string;
  description?: string;
  buttonClasses: string;
  buttonColor: string;
  buttonTextColor: string;
  isOutline: boolean;
}

export function ContactFormWidget({
  linkId,
  title,
  description,
  buttonClasses,
  buttonColor,
  buttonTextColor,
  isOutline,
}: ContactFormWidgetProps) {
  const [expanded, setExpanded] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const bg = isOutline ? "transparent" : buttonColor;
  const fg = isOutline ? buttonColor : buttonTextColor;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ linkId, name: name.trim(), email: email.trim(), message: message.trim() }),
      });
      if (res.ok) {
        setSent(true);
        setName("");
        setEmail("");
        setMessage("");
      }
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div
        className={`w-full ${buttonClasses}`}
        style={{
          backgroundColor: bg,
          color: fg,
          borderColor: isOutline ? fg : undefined,
          borderWidth: isOutline ? "2px" : undefined,
          borderStyle: isOutline ? "solid" : undefined,
        }}
      >
        <div className="px-4 py-6 text-center">
          <p className="text-lg">✓</p>
          <p className="text-sm font-semibold mt-1">Mesajınız gönderildi!</p>
          <p className="text-xs opacity-70 mt-1">En kısa sürede dönüş yapılacaktır.</p>
          <button
            onClick={() => { setSent(false); setExpanded(false); }}
            className="mt-3 text-xs underline opacity-70 hover:opacity-100 transition-opacity"
          >
            Başka mesaj gönder
          </button>
        </div>
      </div>
    );
  }

  if (!expanded) {
    return (
      <button
        onClick={() => setExpanded(true)}
        aria-expanded={false}
        aria-label={`${title} - İletişim formunu aç`}
        className={`w-full ${buttonClasses}`}
        style={{
          backgroundColor: bg,
          color: fg,
          borderColor: isOutline ? fg : undefined,
          borderWidth: isOutline ? "2px" : undefined,
          borderStyle: isOutline ? "solid" : undefined,
        }}
      >
        <div className="px-4 py-4 text-center">
          <p className="text-sm font-semibold flex items-center justify-center gap-2">
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
            {title}
          </p>
          {description && <p className="text-xs opacity-70 mt-1">{description}</p>}
        </div>
      </button>
    );
  }

  return (
    <div
      className={`w-full ${buttonClasses} overflow-hidden`}
      style={{
        backgroundColor: bg,
        color: fg,
        borderColor: isOutline ? fg : undefined,
        borderWidth: isOutline ? "2px" : undefined,
        borderStyle: isOutline ? "solid" : undefined,
      }}
    >
      <div className="px-4 pt-4 pb-2 flex items-center justify-between">
        <p className="text-sm font-semibold">{title}</p>
        <button
          onClick={() => setExpanded(false)}
          aria-label="Formu kapat"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full opacity-70 hover:opacity-100 transition-opacity"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18" /><path d="m6 6 12 12" />
          </svg>
        </button>
      </div>
      {description && (
        <p className="px-4 text-xs opacity-70 mb-2">{description}</p>
      )}
      <form onSubmit={handleSubmit} className="px-4 pb-4 space-y-2.5">
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Adınız"
          aria-label="Adınız"
          required
          className="w-full rounded-lg px-3 py-3 text-sm placeholder:opacity-40 focus:outline-none focus:ring-2 focus:ring-current/20"
          style={{ color: fg, backgroundColor: `color-mix(in srgb, ${fg} 12%, transparent)` }}
        />
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="E-posta adresiniz"
          aria-label="E-posta adresiniz"
          required
          className="w-full rounded-lg px-3 py-3 text-sm placeholder:opacity-40 focus:outline-none focus:ring-2 focus:ring-current/20"
          style={{ color: fg, backgroundColor: `color-mix(in srgb, ${fg} 12%, transparent)` }}
        />
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Mesajınız..."
          aria-label="Mesajınız"
          required
          rows={3}
          className="w-full rounded-lg px-3 py-3 text-sm placeholder:opacity-40 focus:outline-none focus:ring-2 focus:ring-current/20 resize-none"
          style={{ color: fg, backgroundColor: `color-mix(in srgb, ${fg} 12%, transparent)` }}
        />
        <button
          type="submit"
          disabled={sending}
          className="w-full rounded-lg py-2.5 text-sm font-semibold transition-opacity disabled:opacity-50"
          style={{
            backgroundColor: fg,
            color: bg === "transparent" ? "#fff" : bg,
          }}
        >
          {sending ? "Gönderiliyor..." : "Gönder"}
        </button>
      </form>
    </div>
  );
}
