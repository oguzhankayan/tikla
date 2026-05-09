"use client";

import { useState } from "react";
import { IconMail, IconCheck, IconLoader2 } from "@tabler/icons-react";

interface EmailCollectMeta {
  heading?: string;
  buttonText?: string;
  placeholder?: string;
  bgColor?: string;
  buttonColor?: string;
  buttonTextColor?: string;
  textColor?: string;
}

interface EmailSubscribeFormProps {
  username: string;
  /** Profile theme defaults */
  buttonColor: string;
  buttonTextColor: string;
  textColor: string;
  buttonClasses: string;
  /** Per-link overrides from metadata */
  metadata?: EmailCollectMeta | null;
}

export function EmailSubscribeForm({
  username,
  buttonColor: themeBtnColor,
  buttonTextColor: themeBtnTextColor,
  textColor: themeTextColor,
  buttonClasses,
  metadata,
}: EmailSubscribeFormProps) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  // Use per-link colors if set, otherwise fall back to profile theme
  const btnColor = metadata?.buttonColor || themeBtnColor;
  const btnTextColor = metadata?.buttonTextColor || themeBtnTextColor;
  const txtColor = metadata?.textColor || themeTextColor;
  const bgColor = metadata?.bgColor || `${btnColor}10`;
  const heading = metadata?.heading || "";
  const buttonText = metadata?.buttonText || "Abone Ol";
  const placeholder = metadata?.placeholder || "E-posta adresin";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setStatus("loading");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), username }),
      });
      const data = await res.json();

      if (res.ok) {
        setStatus("success");
        setMessage(data.message || "Doğrulama e-postası gönderildi!");
        setEmail("");
      } else {
        setStatus("error");
        setMessage(data.error || "Bir sorun oluştu.");
      }
    } catch {
      setStatus("error");
      setMessage("Bağlantı hatası. Lütfen tekrar dene.");
    }
  };

  if (status === "success") {
    return (
      <div
        className={`w-full flex items-center gap-3 px-4 py-3.5 ${buttonClasses}`}
        style={{ backgroundColor: bgColor, borderColor: `${btnColor}30`, borderWidth: "1px" }}
      >
        <IconCheck className="h-5 w-5 flex-shrink-0" style={{ color: btnColor }} />
        <p className="text-sm" style={{ color: txtColor }}>{message}</p>
      </div>
    );
  }

  return (
    <div className="w-full space-y-2">
      {heading && (
        <p className="text-sm font-medium text-center" style={{ color: txtColor }}>{heading}</p>
      )}
      <form onSubmit={handleSubmit}>
        <div
          className={`flex items-center gap-2 overflow-hidden ${buttonClasses}`}
          style={{
            backgroundColor: bgColor,
            borderColor: `${btnColor}25`,
            borderWidth: "1px",
          }}
        >
          <div className="flex-1 flex items-center gap-2 px-3">
            <IconMail className="h-4 w-4 flex-shrink-0 opacity-50" style={{ color: txtColor }} />
            <input
              type="email"
              value={email}
              onChange={(e) => { setEmail(e.target.value); setStatus("idle"); setMessage(""); }}
              placeholder={placeholder}
              required
              className="flex-1 bg-transparent py-3 text-sm outline-none placeholder:opacity-40"
              style={{ color: txtColor }}
            />
          </div>
          <button
            type="submit"
            disabled={status === "loading" || !email.trim()}
            className="flex-shrink-0 px-4 py-3 text-sm font-semibold transition-opacity disabled:opacity-50"
            style={{ backgroundColor: btnColor, color: btnTextColor }}
          >
            {status === "loading" ? (
              <IconLoader2 className="h-4 w-4 animate-spin" />
            ) : (
              buttonText
            )}
          </button>
        </div>
        {status === "error" && message && (
          <p className="text-xs mt-1.5 opacity-70" style={{ color: txtColor }}>{message}</p>
        )}
      </form>
    </div>
  );
}
