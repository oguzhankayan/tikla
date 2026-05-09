"use client";

import { useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  IconCheck,
  IconX,
  IconLoader2,
  IconCamera,
  IconArrowRight,
  IconSparkles,
  IconWand,
  IconArrowLeft,
} from "@tabler/icons-react";
import { trackSignUp, trackOnboardingComplete } from "@/lib/analytics";
import Image from "next/image";
import { getImageUrl } from "@/lib/image-url";

interface OnboardingClientProps {
  currentUsername: string;
  currentDisplayName: string | null;
  currentAvatarUrl: string | null;
  currentBio: string | null;
}

export function OnboardingClient({
  currentUsername,
  currentDisplayName,
  currentAvatarUrl,
  currentBio,
}: OnboardingClientProps) {
  const [step, setStep] = useState(1);

  // Step 1 state
  const [username, setUsername] = useState(currentUsername);
  const [usernameStatus, setUsernameStatus] = useState<"idle" | "checking" | "available" | "taken" | "error">("idle");
  const [usernameError, setUsernameError] = useState("");
  const checkTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Step 2 state
  const [displayName, setDisplayName] = useState(currentDisplayName || "");
  const [bio, setBio] = useState(currentBio || "");
  const [avatarUrl, setAvatarUrl] = useState(currentAvatarUrl);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [completing, setCompleting] = useState(false);
  const [completeError, setCompleteError] = useState("");

  // Step 3 (AI) state
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiSocialLinks, setAiSocialLinks] = useState("");
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiError, setAiError] = useState("");
  const [aiLinks, setAiLinks] = useState<{ title: string; url: string; size?: string }[]>([]);
  const [aiSocialIcons, setAiSocialIcons] = useState<{ platform: string; url: string }[]>([]);
  const [aiTheme, setAiTheme] = useState<{ themeId: string; fontFamily?: string } | null>(null);

  // ─── Username validation ───
  const checkUsername = useCallback(async (value: string) => {
    if (value.length < 3) {
      setUsernameStatus("error");
      setUsernameError("En az 3 karakter olmalı");
      return;
    }
    if (value.length > 15) {
      setUsernameStatus("error");
      setUsernameError("En fazla 15 karakter olabilir");
      return;
    }
    if (!/^[a-z0-9._]+$/.test(value)) {
      setUsernameStatus("error");
      setUsernameError("Sadece küçük harf, rakam, nokta ve alt çizgi");
      return;
    }

    setUsernameStatus("checking");
    try {
      const res = await fetch(`/api/onboarding/check-username?username=${encodeURIComponent(value)}`);
      const data = await res.json();
      if (data.available) {
        setUsernameStatus("available");
        setUsernameError("");
      } else {
        setUsernameStatus("taken");
        setUsernameError(data.error || "Bu kullanıcı adı alınmış");
      }
    } catch {
      setUsernameStatus("error");
      setUsernameError("Kontrol edilemedi, tekrar deneyin");
    }
  }, []);

  const handleUsernameChange = (value: string) => {
    const clean = value.toLowerCase().replace(/[^a-z0-9._]/g, "").slice(0, 15);
    setUsername(clean);
    setUsernameStatus("idle");
    setUsernameError("");

    if (checkTimeoutRef.current) clearTimeout(checkTimeoutRef.current);
    if (clean.length >= 3) {
      checkTimeoutRef.current = setTimeout(() => checkUsername(clean), 400);
    }
  };

  // ─── Avatar upload ───
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setCompleteError("Fotoğraf en fazla 5 MB olabilir.");
      return;
    }

    setAvatarUploading(true);
    setCompleteError("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        setAvatarUrl(data.url);
      } else {
        setCompleteError("Fotoğraf yüklenemedi. Farklı bir dosya deneyin.");
      }
    } catch {
      setCompleteError("Fotoğraf yüklenirken bağlantı hatası oluştu.");
    } finally {
      setAvatarUploading(false);
    }
  };

  // ─── Complete onboarding ───
  const handleComplete = async () => {
    setCompleting(true);
    setCompleteError("");
    try {
      // Get ref/invite from localStorage (set during sign-up)
      const ref = typeof window !== "undefined" ? localStorage.getItem("tikla_ref") : null;
      const invite = typeof window !== "undefined" ? localStorage.getItem("tikla_invite") : null;

      const res = await fetch("/api/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username,
          displayName: displayName || null,
          bio: bio || null,
          avatarUrl,
          ...(ref ? { ref } : {}),
          ...(invite ? { invite } : {}),
          ...(aiLinks.length > 0 ? { aiLinks } : {}),
          ...(aiSocialIcons.length > 0 ? { aiSocialIcons } : {}),
          ...(aiTheme ? { aiTheme } : {}),
        }),
      });
      if (res.ok) {
        // Clean up ref/invite from localStorage
        localStorage.removeItem("tikla_ref");
        localStorage.removeItem("tikla_invite");
        trackSignUp();
        trackOnboardingComplete();
        // Full page navigation to avoid stale server component cache
        window.location.href = "/dashboard?welcome=1";
        return;
      }
      const data = await res.json().catch(() => null);
      const serverError = data?.error;
      if (res.status === 409) {
        setCompleteError(serverError || "Bu kullanıcı adı zaten kullanılıyor. Farklı bir tane dene.");
        setStep(1);
        setUsernameStatus("taken");
        setUsernameError(serverError || "Bu kullanıcı adı alınmış");
      } else if (res.status === 400) {
        setCompleteError(serverError || "Kullanıcı adı geçersiz. Kontrol edip tekrar dene.");
        setStep(1);
      } else {
        setCompleteError("Bir sorun oluştu. Lütfen tekrar dene.");
      }
    } catch {
      setCompleteError("İnternet bağlantını kontrol edip tekrar dene.");
    } finally {
      setCompleting(false);
    }
  };

  // ─── AI profile generation ───
  const handleAiGenerate = async () => {
    if (aiPrompt.trim().length < 10) {
      setAiError("En az 10 karakter yazmalısın.");
      return;
    }
    setAiGenerating(true);
    setAiError("");
    try {
      const socialLinks = aiSocialLinks
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l.startsWith("http"));
      const res = await fetch("/api/ai/generate-profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiPrompt, socialLinks }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        if (data?.limitReached) {
          setAiError("AI profil oluşturma hakkın doldu.");
        } else {
          setAiError(data?.error || "Bir sorun oluştu. Tekrar dene.");
        }
        return;
      }
      const { profile } = await res.json();
      // Fill form fields
      if (profile.displayName) setDisplayName(profile.displayName);
      if (profile.bio) setBio(profile.bio);
      if (profile.links) setAiLinks(profile.links);
      if (profile.socialIcons) setAiSocialIcons(profile.socialIcons);
      if (profile.theme) setAiTheme(profile.theme);
      // Go back to step 2 with filled data
      setStep(2);
    } catch {
      setAiError("Bağlantı hatası. Tekrar dene.");
    } finally {
      setAiGenerating(false);
    }
  };

  const canProceedStep1 = usernameStatus === "available" || (username === currentUsername && username.length >= 3);

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4">
      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-brand-600/6 blur-[120px]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <Image
            src="/logo-full.svg"
            alt="Tıkla"
            width={120}
            height={30}
            className="h-8 w-auto brightness-0 invert mx-auto"
            priority
          />
          <p className="text-zinc-500 text-sm mt-3">Profilini oluşturalım</p>
        </motion.div>

        {/* Step indicator */}
        <div className="flex items-center justify-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                s === step ? "w-8 bg-brand-500" : s < step ? "w-8 bg-brand-500/50" : "w-8 bg-zinc-700"
              }`}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="rounded-2xl border border-white/10 bg-zinc-900/80 backdrop-blur-xl p-6 shadow-2xl">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-brand-500/10 mb-3">
                    <IconSparkles className="h-6 w-6 text-brand-400" />
                  </div>
                  <h2 className="text-xl font-bold text-white">Hoş geldin!</h2>
                  <p className="text-sm text-zinc-400 mt-1">
                    Önce sana özel bir link oluşturalım
                  </p>
                </div>

                {/* Username input */}
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-zinc-300">
                    Kullanıcı Adın
                  </label>
                  <div className="relative">
                    <div className="flex items-center rounded-xl border border-white/10 bg-zinc-800/60 overflow-hidden focus-within:border-brand-500/50 focus-within:ring-2 focus-within:ring-brand-500/20 transition-all">
                      <span className="pl-4 pr-1 text-sm text-zinc-500 select-none whitespace-nowrap">
                        tikla.to/
                      </span>
                      <input
                        type="text"
                        value={username}
                        onChange={(e) => handleUsernameChange(e.target.value)}
                        placeholder="kullaniciadi"
                        maxLength={15}
                        aria-invalid={!!usernameError || undefined}
                        aria-describedby={usernameError ? "username-error" : undefined}
                        className="flex-1 bg-transparent px-1 py-3 text-sm text-white placeholder:text-zinc-600 focus:outline-none"
                        autoFocus
                      />
                      <div className="pr-3">
                        {usernameStatus === "checking" && (
                          <IconLoader2 className="h-4 w-4 text-zinc-500 animate-spin" />
                        )}
                        {usernameStatus === "available" && (
                          <IconCheck className="h-4 w-4 text-emerald-400" />
                        )}
                        {(usernameStatus === "taken" || usernameStatus === "error") && username.length >= 3 && (
                          <IconX className="h-4 w-4 text-red-400" />
                        )}
                      </div>
                    </div>
                  </div>

                  {usernameError && (
                    <p id="username-error" role="alert" className="text-xs text-red-400">{usernameError}</p>
                  )}
                  {usernameStatus === "available" && (
                    <p className="text-xs text-emerald-400">Bu kullanıcı adı uygun!</p>
                  )}
                  <p className="text-[11px] text-zinc-600">
                    3-15 karakter · Küçük harf, rakam, nokta ve alt çizgi
                  </p>
                </div>

                <button
                  onClick={() => setStep(2)}
                  disabled={!canProceedStep1}
                  className="w-full mt-6 flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Devam Et
                  <IconArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="rounded-2xl border border-white/10 bg-zinc-900/80 backdrop-blur-xl p-6 shadow-2xl">
                <div className="text-center mb-6">
                  <h2 className="text-xl font-bold text-white">Profilini Tamamla</h2>
                  <p className="text-sm text-zinc-400 mt-1">
                    Ziyaretçilerin seni tanısın
                  </p>
                </div>

                {/* Avatar */}
                <div className="flex justify-center mb-6">
                  <div
                    className="relative cursor-pointer group"
                    onClick={() => avatarInputRef.current?.click()}
                  >
                    {avatarUrl ? (
                      <img
                        src={getImageUrl(avatarUrl, 128)}
                        alt="Profil"
                        className="w-24 h-24 rounded-full object-cover border-2 border-white/20 shadow-lg"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-500 to-pink-500 border-2 border-white/20 shadow-lg flex items-center justify-center">
                        <IconCamera className="h-8 w-8 text-white/70" />
                      </div>
                    )}
                    <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <IconCamera className="h-5 w-5 text-white" />
                    </div>
                    {avatarUploading && (
                      <div className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center">
                        <IconLoader2 className="h-6 w-6 text-white animate-spin" />
                      </div>
                    )}
                    <input
                      ref={avatarInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleAvatarChange}
                    />
                  </div>
                </div>

                {/* Display Name */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                      Görünen İsim
                    </label>
                    <input
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value.replace(/@/g, ""))}
                      placeholder="Adın Soyadın"
                      className="w-full rounded-xl border border-white/10 bg-zinc-800/60 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-brand-500/50 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-all"
                    />
                  </div>

                  {/* Bio */}
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                      Hakkında
                    </label>
                    <textarea
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Kendini kısaca tanıt..."
                      rows={3}
                      maxLength={160}
                      className="w-full rounded-xl border border-white/10 bg-zinc-800/60 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-brand-500/50 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-all resize-none"
                    />
                    <p className="text-right text-[11px] text-zinc-600 mt-1">
                      {bio.length}/160
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setStep(1)}
                    className="rounded-xl border border-white/10 bg-zinc-800/60 px-4 py-3 text-sm font-medium text-zinc-400 hover:text-white hover:border-white/20 transition-all"
                  >
                    Geri
                  </button>
                  <button
                    onClick={handleComplete}
                    disabled={completing}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-50 transition-all"
                  >
                    {completing ? (
                      <>
                        <IconLoader2 className="h-4 w-4 animate-spin" />
                        Hazırlanıyor...
                      </>
                    ) : (
                      <>
                        Başlayalım!
                        <IconSparkles className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>

                {completeError && (
                  <p className="mt-3 text-xs text-red-400 text-center">{completeError}</p>
                )}

                {/* AI profile option */}
                <div className="relative mt-4">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-white/5" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="bg-zinc-900 px-3 text-zinc-600">veya</span>
                  </div>
                </div>
                <button
                  onClick={() => setStep(3)}
                  className="w-full mt-4 flex items-center justify-center gap-2 rounded-xl border border-brand-500/30 bg-brand-500/5 px-4 py-3 text-sm font-medium text-brand-400 hover:bg-brand-500/10 hover:border-brand-500/50 transition-all"
                >
                  <IconWand className="h-4 w-4" />
                  AI ile Profil Oluştur
                </button>

                {/* AI generated content indicator */}
                {(aiLinks.length > 0 || aiSocialIcons.length > 0 || aiTheme) && (
                  <div className="mt-3 rounded-lg bg-brand-500/5 border border-brand-500/20 px-3 py-2">
                    <p className="text-xs text-brand-400 flex items-center gap-1.5">
                      <IconSparkles className="h-3 w-3" />
                      AI profil verileri hazır
                      {aiLinks.length > 0 && ` · ${aiLinks.length} link`}
                      {aiSocialIcons.length > 0 && ` · ${aiSocialIcons.length} sosyal ikon`}
                      {aiTheme && " · tema"}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="rounded-2xl border border-white/10 bg-zinc-900/80 backdrop-blur-xl p-6 shadow-2xl">
                <div className="text-center mb-6">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-brand-500/10 mb-3">
                    <IconWand className="h-6 w-6 text-brand-400" />
                  </div>
                  <h2 className="text-xl font-bold text-white">AI ile Profil Oluştur</h2>
                  <p className="text-sm text-zinc-400 mt-1">
                    Kendini anlat, gerisini AI halletsin
                  </p>
                </div>

                <div className="space-y-4">
                  {/* Description textarea */}
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                      Kendini Anlat
                    </label>
                    <textarea
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="Örn: İstanbul'da yaşayan bir yazılımcıyım. YouTube'da teknoloji videoları çekiyorum, blog yazıyorum..."
                      rows={4}
                      className="w-full rounded-xl border border-white/10 bg-zinc-800/60 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-brand-500/50 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-all resize-none"
                      autoFocus
                    />
                    <p className="text-right text-[11px] text-zinc-600 mt-1">
                      {aiPrompt.length} karakter (min 10)
                    </p>
                  </div>

                  {/* Social links textarea */}
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                      Sosyal Medya Linklerin
                      <span className="text-zinc-600 font-normal ml-1">(opsiyonel)</span>
                    </label>
                    <textarea
                      value={aiSocialLinks}
                      onChange={(e) => setAiSocialLinks(e.target.value)}
                      placeholder={"https://instagram.com/kullaniciadi\nhttps://youtube.com/@kanal\nhttps://x.com/kullaniciadi"}
                      rows={3}
                      className="w-full rounded-xl border border-white/10 bg-zinc-800/60 px-4 py-3 text-sm text-white placeholder:text-zinc-600 focus:border-brand-500/50 focus:outline-none focus:ring-2 focus:ring-brand-500/20 transition-all resize-none font-mono text-xs"
                    />
                    <p className="text-[11px] text-zinc-600 mt-1">
                      Her satıra bir link yaz
                    </p>
                  </div>
                </div>

                {aiError && (
                  <p className="mt-3 text-xs text-red-400 text-center">{aiError}</p>
                )}

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setStep(2)}
                    disabled={aiGenerating}
                    className="rounded-xl border border-white/10 bg-zinc-800/60 px-4 py-3 text-sm font-medium text-zinc-400 hover:text-white hover:border-white/20 transition-all flex items-center gap-1.5"
                  >
                    <IconArrowLeft className="h-4 w-4" />
                    Geri
                  </button>
                  <button
                    onClick={handleAiGenerate}
                    disabled={aiGenerating || aiPrompt.trim().length < 10}
                    className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                  >
                    {aiGenerating ? (
                      <>
                        <IconLoader2 className="h-4 w-4 animate-spin" />
                        Oluşturuluyor...
                      </>
                    ) : (
                      <>
                        <IconWand className="h-4 w-4" />
                        Oluştur
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Preview card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-6 rounded-xl border border-white/5 bg-zinc-900/40 p-4 text-center"
        >
          <p className="text-[11px] text-zinc-600">Profilin şöyle görünecek</p>
          <div className="flex items-center justify-center gap-3 mt-3">
            {avatarUrl ? (
              <img src={getImageUrl(avatarUrl, 64)} alt="" className="w-8 h-8 rounded-full object-cover" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-500 to-pink-500" />
            )}
            <div className="text-left">
              <p className="text-sm font-semibold text-white">
                {displayName || username || "kullaniciadi"}
              </p>
              <p className="text-[11px] text-zinc-500">tikla.to/{username || "..."}</p>
            </div>
          </div>
        </motion.div>

        {/* Footer branding */}
        <p className="text-center text-[11px] text-zinc-700 mt-6">tikla.to</p>
      </div>
    </div>
  );
}
