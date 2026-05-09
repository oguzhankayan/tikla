"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import type { User, Profile, Link } from "@/lib/db/schema";
import { cn } from "@/lib/utils";
import { isLightColor } from "@/lib/utils/color";
import { LinkButton } from "./link-button";
import { normalizeLayout } from "@/components/dashboard/sortable-link-card";
import { SocialIcons } from "./social-icons";
import { EmailSubscribeForm } from "./email-subscribe-form";
import { ContactFormWidget } from "./contact-form-widget";
import { ExclusiveContentCard } from "./exclusive-content-card";
import { InAppBrowserOverlay } from "../deep-link/in-app-browser-overlay";
import { ProfileViewTracker } from "./profile-view-tracker";
import { canAccessFeature, getEffectivePlan, type PlanType } from "@/lib/plan-limits";
import { trackLinkClick } from "@/lib/analytics";
import { getImageUrl, isOwnStorageUrl } from "@/lib/image-url";

interface ProfilePageProps {
  user: User;
  profile: Profile | null;
  links: Link[];
  defaultTab?: "links" | "shop";
}

/* ─── Animation variants ─── */

// Quart ease-out for confident, snappy feel
const easeOutQuart = [0.25, 1, 0.5, 1] as [number, number, number, number];

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: easeOutQuart },
  }),
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.7 },
  visible: (i: number) => ({
    opacity: 1,
    scale: 1,
    transition: { duration: 0.7, delay: i * 0.1, ease: easeOutQuart },
  }),
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07, delayChildren: 0.25 } },
};

const linkItem = {
  hidden: { opacity: 0, y: 20, scale: 0.96 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.45, ease: easeOutQuart },
  },
};

/* ─── Helpers ─── */

function getButtonClasses(buttonShape: string | null, buttonStyle: string | null) {
  let shape = "rounded-xl";
  switch (buttonShape) {
    case "pill":   shape = "rounded-full"; break;
    case "square": shape = "rounded-lg"; break;
  }

  let extra = "";
  if (buttonStyle === "outline") extra = " border-2 !bg-transparent";
  if (buttonStyle === "shadow") extra = " shadow-lg";

  return shape + extra;
}

/** For complex widgets (contact form, music link, etc.) cap the border-radius
 *  so they don't become circular when pill shape is selected. */
function getWidgetClasses(buttonShape: string | null, buttonStyle: string | null) {
  let shape = "rounded-xl";
  switch (buttonShape) {
    case "pill":   shape = "rounded-2xl"; break; // cap at 2xl instead of full
    case "square": shape = "rounded-lg"; break;
  }

  let extra = "";
  if (buttonStyle === "outline") extra = " border-2 !bg-transparent";
  if (buttonStyle === "shadow") extra = " shadow-lg";

  return shape + extra;
}

function sanitizeCss(css: string): string {
  // Remove any potential script injection vectors
  let s = css.slice(0, 10000);
  // Block dangerous CSS functions and properties
  s = s.replace(/url\s*\(/gi, "/* blocked */(");
  s = s.replace(/expression\s*\(/gi, "/* blocked */(");
  s = s.replace(/@import/gi, "/* blocked */");
  s = s.replace(/javascript\s*:/gi, "/* blocked */");
  s = s.replace(/-moz-binding/gi, "/* blocked */");
  s = s.replace(/behavior\s*:/gi, "/* blocked */");
  s = s.replace(/content\s*:\s*['"]/gi, "content: /* blocked */");
  return s;
}

function BioText({ text, color, className }: { text: string; color: string; className?: string }) {
  const [expanded, setExpanded] = useState(false);
  const [isClamped, setIsClamped] = useState(false);

  return (
    <div className={className}>
      <p
        ref={(el) => {
          if (el && !expanded) {
            setIsClamped(el.scrollHeight > el.clientHeight);
          }
        }}
        className={cn(!expanded && "line-clamp-3")}
        style={{ color }}
      >
        {text}
      </p>
      {isClamped && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="mt-0.5 text-[0.85em] font-semibold underline underline-offset-2 decoration-1 opacity-60 hover:opacity-100 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          style={{ color }}
        >
          {expanded ? "Daha az" : "Devamını oku"}
        </button>
      )}
    </div>
  );
}

/* ─── Component ─── */

export function ProfilePage({ user, profile, links, defaultTab }: ProfilePageProps) {
  const prefersReducedMotion = useReducedMotion();
  const backgroundColor = profile?.backgroundColor || "#ffffff";
  const wallpaperStyle = (profile?.wallpaperStyle as string) || "fill";
  const gradientStartColor = (profile?.gradientStartColor as string) || backgroundColor;
  const gradientEndColor = (profile?.gradientEndColor as string) || backgroundColor;
  const gradientDirection = (profile?.gradientDirection as string) || "to bottom";
  const textColor = profile?.textColor || "#111827";
  const titleColor = profile?.titleColor || "#ffffff";
  const fontFamily = profile?.fontFamily || "Sora";
  // Handle backwards compatibility: appearance editor may save shape values
  // ("rounded", "pill", "square") into buttonStyle instead of buttonShape
  const shapeValues = ["rounded", "pill", "square"];
  const rawButtonStyle = profile?.buttonStyle || "fill";
  const rawButtonShape = (profile?.buttonShape as string) || null;
  const buttonStyle = shapeValues.includes(rawButtonStyle) ? "fill" : rawButtonStyle;
  const buttonShape = rawButtonShape || (shapeValues.includes(rawButtonStyle) ? rawButtonStyle : "rounded");
  const buttonColor = profile?.buttonColor || "#6c47ff";
  const buttonTextColor = profile?.buttonTextColor || "#ffffff";
  const backgroundImage = (profile?.backgroundImage as string) || null;
  const isLightBg = isLightColor(backgroundColor);
  const headerLayout = (profile?.headerLayout as string) || "classic";
  const titleSize = (profile?.titleSize as string) || "small";
  const showBranding = profile?.showBranding ?? true;
  const socialIcons = profile?.socialIcons || [];
  const customCss = profile?.customCss;

  // Build background style
  const isBlurWallpaper = wallpaperStyle === "blur" && user.avatarUrl;
  let backgroundStyle: React.CSSProperties = { backgroundColor };
  if (wallpaperStyle === "gradient") {
    backgroundStyle = {
      background: profile?.backgroundGradient || `linear-gradient(${gradientDirection}, ${gradientStartColor}, ${gradientEndColor})`,
    };
  } else if (isBlurWallpaper) {
    backgroundStyle = { backgroundColor, position: "relative" as const };
  }

  const buttonClasses = getButtonClasses(buttonShape, buttonStyle);
  const widgetClasses = getWidgetClasses(buttonShape, buttonStyle);
  const isOutline = buttonStyle === "outline";

  const displayName = user.displayName || `@${user.username}`;
  const effectivePlan = getEffectivePlan(user.plan as PlanType, user.trialEndsAt);
  const isPaid = effectivePlan !== "free";
  const emailCollectionEnabled = effectivePlan !== "free";

  // All links in flat order (position-based from database)
  // Shop products are separated into their own tab
  const shopProducts = links.filter((l) => l.type === "shop-product");
  const nonShopLinks = links.filter((l) => l.type !== "shop-product");
  const hasShop = shopProducts.length > 0;
  const [activeTab, setActiveTab] = useState<"links" | "shop">(
    defaultTab && hasShop ? defaultTab : "links"
  );

  // Build ordered items from flat link list — no section grouping
  const orderedItems: { kind: "header" | "link" | "contact-form" | "event" | "music-link" | "map" | "exclusive-content"; link: Link }[] = [];
  for (const link of nonShopLinks) {
    const type = link.type ?? "link";
    if (type === "header") orderedItems.push({ kind: "header", link });
    else if (type === "contact-form") orderedItems.push({ kind: "contact-form", link });
    else if (type === "event") orderedItems.push({ kind: "event", link });
    else if (type === "music-link") orderedItems.push({ kind: "music-link", link });
    else if (type === "map") orderedItems.push({ kind: "map", link });
    else if (type === "exclusive-content") orderedItems.push({ kind: "exclusive-content", link });
    else orderedItems.push({ kind: "link", link });
  }

  const hasProfileVideo = !!profile?.profileVideoUrl;
  const isHero = headerLayout === "hero";
  const titleFontSize = titleSize === "large" ? "text-4xl lg:text-6xl" : "text-2xl lg:text-4xl";

  // Pre-compute animation indices for staggered delays
  const animIndices = useMemo(() => {
    let idx = 0;
    const hasAvatar = !!(user.avatarUrl || profile?.profileVideoUrl);
    return {
      avatar: hasAvatar ? idx++ : 0,
      name: idx++,
      bio: user.bio ? idx++ : 0,
      social: socialIcons.length > 0 ? idx++ : 0,
    };
  }, [user.avatarUrl, user.bio, profile?.profileVideoUrl, socialIcons.length]);

  // When user prefers reduced motion, skip entrance animations
  const motionProps = prefersReducedMotion
    ? { initial: undefined, animate: undefined, variants: undefined }
    : {};

  return (
    <main
      className="relative min-h-screen flex flex-col items-center overflow-hidden"
      style={{
        ...backgroundStyle,
        color: textColor,
        fontFamily: `'${fontFamily}', sans-serif`,
      }}
    >
      <ProfileViewTracker username={user.username} />
      {customCss && <style dangerouslySetInnerHTML={{ __html: sanitizeCss(customCss) }} />}

      {/* Background image — sits behind wallpaper overlay */}
      {backgroundImage && (
        <div
          className="absolute inset-0 z-0"
          style={{
            backgroundImage: `url(${getImageUrl(backgroundImage, 672)})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            opacity: 0.35,
            filter: "blur(1px)",
          }}
        />
      )}

      {/* Wallpaper overlay — semi-transparent when background image present */}
      {backgroundImage && !isBlurWallpaper && (
        <div
          className="absolute inset-0 z-0"
          style={{
            ...(wallpaperStyle === "gradient"
              ? { background: profile?.backgroundGradient || `linear-gradient(${gradientDirection}, ${gradientStartColor}, ${gradientEndColor})` }
              : { backgroundColor }),
            opacity: 0.7,
          }}
        />
      )}

      {/* Blur wallpaper — profile picture as blurred background */}
      {isBlurWallpaper && (
        <motion.div
          className="absolute inset-0 z-0"
          initial={{ opacity: 0, scale: 1.4 }}
          animate={{ opacity: 1, scale: 1.2 }}
          transition={{ duration: 1.5, ease: easeOutQuart }}
          style={{
            backgroundImage: `url(${getImageUrl(user.avatarUrl!, 400)})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
            filter: "blur(50px) brightness(0.65) saturate(1.2)",
          }}
        />
      )}

      {/* In-app browser overlay — shows instructions to open in real browser */}
      <InAppBrowserOverlay
        enabled={
          canAccessFeature(effectivePlan, "deepLinks") &&
          (profile?.deeplinkBannerEnabled ?? false)
        }
        links={links.map((l) => ({ id: l.id, url: l.url }))}
      />

      {/* Content — full-width on mobile, card with border on desktop */}
      <div className="w-full lg:max-w-[600px] lg:mx-auto lg:my-12 lg:rounded-[2.5rem] lg:border lg:border-white/[0.12] lg:shadow-[0_8px_40px_-8px_rgba(0,0,0,0.2)] lg:overflow-hidden relative z-10">
        <div className={cn("px-5 pt-10 pb-10 lg:px-6 lg:pb-12 flex flex-col items-center", isHero && (user.avatarUrl || hasProfileVideo) ? "lg:pt-0" : "lg:pt-10")}>
        {/* Hero Layout */}
        {isHero && (user.avatarUrl || hasProfileVideo) ? (
          <>
            <motion.div
              className="relative w-[calc(100%+2.5rem)] -mx-5 -mt-12 lg:w-[calc(100%+3rem)] lg:-mx-6 lg:mt-0"
              initial={{ opacity: 0, y: -30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, ease: easeOutQuart }}
            >
              {/* Edge-to-edge media with CSS mask to fade bottom into background */}
              {profile?.profileVideoUrl ? (
                <video
                  src={profile.profileVideoUrl}
                  poster={user.avatarUrl ? getImageUrl(user.avatarUrl, 672) : undefined}
                  autoPlay
                  loop
                  muted
                  playsInline
                  width={672}
                  height={672}
                  aria-label={`${displayName} profil videosu`}
                  className="w-full aspect-square lg:aspect-[4/3] object-cover block"
                  style={{
                    maskImage: "linear-gradient(to bottom, black 60%, transparent 100%)",
                    WebkitMaskImage: "linear-gradient(to bottom, black 60%, transparent 100%)",
                  }}
                >
                  <track kind="descriptions" label="Açıklama" />
                </video>
              ) : (
                <div
                  className="relative w-full aspect-square lg:aspect-[4/3]"
                  style={{
                    maskImage: "linear-gradient(to bottom, black 35%, transparent 100%)",
                    WebkitMaskImage: "linear-gradient(to bottom, black 35%, transparent 100%)",
                  }}
                >
                  <Image
                    src={getImageUrl(user.avatarUrl!, 672)}
                    alt={displayName}
                    fill
                    priority
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 672px"
                  />
                </div>
              )}
              {/* Name positioned over the faded area */}
              <motion.div
                className="absolute inset-x-0 bottom-0 px-6 pb-4 flex flex-col items-center text-center"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4, ease: easeOutQuart }}
              >
                <h1
                  className={`${titleFontSize} font-extrabold tracking-tight flex items-center gap-2`}
                  style={{ color: titleColor }}
                >
                  {displayName}
                  {isPaid && (
                    <svg className="h-6 w-6 flex-shrink-0" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="10" fill={isLightColor(titleColor) ? "#1d4ed8" : "#3b82f6"} />
                      <path d="M8.5 12.5l2 2 5-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </h1>
              </motion.div>
            </motion.div>
            {/* Bio below hero — expands downward without covering the image */}
            {user.bio && (
              <BioText
                text={user.bio}
                color={textColor}
                className="mt-4 text-sm lg:text-base text-center max-w-sm lg:max-w-md leading-relaxed"
              />
            )}
          </>
        ) : (
          <>
            {/* Classic Avatar with scale-in animation + colored glow ring */}
            {(user.avatarUrl || profile?.profileVideoUrl) && (
              <motion.div
                className="relative"
                custom={animIndices.avatar}
                initial="hidden"
                animate="visible"
                variants={scaleIn}
              >
                {/* Glow ring behind the avatar */}
                <div
                  className="absolute -inset-1 rounded-full opacity-40 blur-md"
                  style={{ backgroundColor: buttonColor }}
                />
                <div className="relative">
                  {profile?.profileVideoUrl ? (
                    <video
                      src={profile.profileVideoUrl}
                      poster={user.avatarUrl ? getImageUrl(user.avatarUrl, 320) : undefined}
                      autoPlay
                      loop
                      muted
                      playsInline
                      width={160}
                      height={160}
                      aria-label={`${displayName} profil videosu`}
                      className="w-28 h-28 lg:w-36 lg:h-36 rounded-full object-cover ring-2 ring-white/20 shadow-lg"
                    >
                      <track kind="descriptions" label="Açıklama" />
                    </video>
                  ) : (
                    <Image
                      src={getImageUrl(user.avatarUrl!, 320)}
                      alt={displayName}
                      width={160}
                      height={160}
                      priority
                      className="w-28 h-28 lg:w-36 lg:h-36 rounded-full object-cover ring-2 ring-white/20 shadow-lg"
                    />
                  )}
                </div>
              </motion.div>
            )}

            {/* Display Name with fade-up */}
            <motion.h1
              className={`mt-4 ${titleFontSize} font-extrabold tracking-tight text-center flex items-center justify-center gap-2`}
              style={{ color: titleColor }}
              custom={animIndices.name}
              initial="hidden"
              animate="visible"
              variants={fadeUp}
            >
              {displayName}
              {isPaid && (
                <svg className="h-5 w-5 flex-shrink-0" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" fill={isLightColor(titleColor) ? "#1d4ed8" : "#3b82f6"} />
                  <path d="M8.5 12.5l2 2 5-5" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </motion.h1>

            {/* Bio with fade-up */}
            {user.bio && (
              <motion.div
                className="mt-2"
                custom={animIndices.bio}
                initial="hidden"
                animate="visible"
                variants={fadeUp}
              >
                <BioText
                  text={user.bio}
                  color={textColor}
                  className="text-sm lg:text-base text-center max-w-sm lg:max-w-md leading-relaxed"
                />
              </motion.div>
            )}
          </>
        )}

        {/* Social Icons with fade-up */}
        {socialIcons.length > 0 && (
          <motion.div
            className="mt-5"
            custom={animIndices.social}
            initial="hidden"
            animate="visible"
            variants={fadeUp}
          >
            <SocialIcons
              icons={socialIcons}
              size="md"
              userId={user.id}
              deepLinksEnabled={canAccessFeature(effectivePlan, "deepLinks")}
              bgColor={backgroundColor}
            />
          </motion.div>
        )}

        {/* Tab navigation — only shown when shop products exist */}
        {hasShop && (
          <motion.div
            className="w-full flex mt-10 rounded-full p-1"
            role="tablist"
            aria-label="İçerik sekmeleri"
            style={{ backgroundColor: `${buttonColor}20` }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
          >
            <button
              role="tab"
              aria-selected={activeTab === "links"}
              aria-controls="tabpanel-links"
              id="tab-links"
              onClick={() => { setActiveTab("links"); }}
              className="flex-1 py-3 text-sm font-bold rounded-full transition-all duration-300"
              style={activeTab === "links" ? {
                backgroundColor: buttonColor,
                color: buttonTextColor,
              } : {
                backgroundColor: "transparent",
                color: textColor,
                opacity: 0.6,
              }}
            >
              Linkler
            </button>
            <button
              role="tab"
              aria-selected={activeTab === "shop"}
              aria-controls="tabpanel-shop"
              id="tab-shop"
              onClick={() => { setActiveTab("shop"); }}
              className="flex-1 py-3 text-sm font-bold rounded-full transition-all duration-300 flex items-center justify-center gap-1.5"
              style={activeTab === "shop" ? {
                backgroundColor: buttonColor,
                color: buttonTextColor,
              } : {
                backgroundColor: "transparent",
                color: textColor,
                opacity: 0.6,
              }}
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M16 10a4 4 0 01-8 0" />
              </svg>
              Shop
            </button>
          </motion.div>
        )}

        {/* Tab Content — both panels stay mounted; hidden one uses display:none to preserve DOM state */}
        {hasShop && (
          <motion.div
            role="tabpanel"
            id="tabpanel-shop"
            aria-labelledby="tab-shop"
            className="w-full mt-4"
            style={{ display: activeTab === "shop" ? undefined : "none" }}
            initial="hidden"
            animate="visible"
            variants={stagger}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:grid-cols-3 max-w-3xl mx-auto">
              {shopProducts.map((product) => {
                const shopMeta = product.metadata as {
                  price?: string;
                  originalPrice?: string;
                  currency?: string;
                } | null | undefined;
                const currencySymbols: Record<string, string> = {
                  TRY: "\u20BA", USD: "$", EUR: "\u20AC", GBP: "\u00A3",
                };
                const hasUrl = product.url && product.url !== "#" && product.url !== "#shop";
                const sym = currencySymbols[shopMeta?.currency || "TRY"] || shopMeta?.currency || "";
                const Wrapper = hasUrl ? "a" : "div";
                const wrapperProps = hasUrl
                  ? { href: `/go/${product.id}`, target: "_blank" as const, rel: "noopener noreferrer", onClick: () => trackLinkClick(product.id, "shop-product") }
                  : {};
                return (
                  <motion.div key={product.id} variants={linkItem}>
                    <Wrapper
                      {...(!hasUrl ? { role: "article" } : {})}
                      className={cn(
                        "block overflow-hidden",
                        buttonShape === "pill" ? "rounded-2xl" : buttonShape === "square" ? "rounded-lg" : "rounded-xl",
                        hasUrl ? "hover:scale-[1.03] hover:shadow-lg cursor-pointer transition-all duration-200" : "cursor-default",
                      )}
                      style={{
                        backgroundColor: isOutline ? "transparent" : buttonColor,
                        borderColor: isOutline ? buttonColor : undefined,
                        borderWidth: isOutline ? "2px" : undefined,
                        borderStyle: isOutline ? "solid" : undefined,
                      }}
                      {...wrapperProps}
                    >
                      {product.thumbnailUrl ? (
                        <div className="relative w-full aspect-square">
                          <Image
                            src={getImageUrl(product.thumbnailUrl, 448)}
                            alt={product.title || "Urun gorseli"}
                            fill
                            className="object-cover"
                            sizes="(max-width: 768px) 50vw, 224px"
                          />
                        </div>
                      ) : (
                        <div
                          className="w-full aspect-square flex items-center justify-center"
                          style={{ backgroundColor: isOutline ? "rgba(128,128,128,0.1)" : "rgba(255,255,255,0.1)" }}
                        >
                          <svg className="h-8 w-8 opacity-30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                            <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                            <line x1="3" y1="6" x2="21" y2="6" />
                            <path d="M16 10a4 4 0 01-8 0" />
                          </svg>
                        </div>
                      )}
                      <div className="px-3.5 py-3">
                        <p
                          className="text-sm font-semibold truncate"
                          style={{ color: isOutline ? buttonColor : buttonTextColor }}
                        >
                          {product.title}
                        </p>
                        {shopMeta?.price && (
                          <div className="flex items-center gap-1.5 mt-1">
                            {shopMeta.originalPrice && (
                              <span
                                className="text-[10px] line-through opacity-50"
                                style={{ color: isOutline ? buttonColor : buttonTextColor }}
                              >
                                {sym}{shopMeta.originalPrice}
                              </span>
                            )}
                            <span
                              className="text-sm font-bold"
                              style={{ color: isOutline ? buttonColor : buttonTextColor }}
                            >
                              {sym}{shopMeta.price}
                            </span>
                          </div>
                        )}
                      </div>
                    </Wrapper>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Links Tab Content (or default when no shop) */}
        <motion.div
          role={hasShop ? "tabpanel" : undefined}
          id={hasShop ? "tabpanel-links" : undefined}
          aria-labelledby={hasShop ? "tab-links" : undefined}
          className="w-full flex flex-col gap-4 mt-10 lg:grid lg:grid-cols-2 lg:gap-5"
          style={hasShop && activeTab !== "links" ? { display: "none" } : undefined}
          initial="hidden"
          animate="visible"
          variants={stagger}
        >
          {orderedItems.map((item) => {
            if (item.kind === "header") {
              const meta = item.link.metadata as {
                alignment?: string;
                fontWeight?: number;
                titleColor?: string;
                useProfileColor?: boolean;
              } | null | undefined;
              const alignment = meta?.alignment ?? "center";
              const fontWeight = meta?.fontWeight ?? 600;
              const color = meta?.useProfileColor === false && meta?.titleColor ? meta.titleColor : textColor;
              const textAlignClass =
                alignment === "left" ? "text-left" :
                alignment === "right" ? "text-right" :
                "text-center";
              return (
                <motion.div
                  key={item.link.id}
                  variants={linkItem}
                  className={`w-full text-xs uppercase tracking-widest mt-8 mb-3 opacity-60 lg:col-span-2 ${textAlignClass}`}
                  style={{ color, fontWeight }}
                >
                  {item.link.title}
                </motion.div>
              );
            }

            if (item.kind === "contact-form") {
              const cfMeta = item.link.metadata as { description?: string } | null | undefined;
              return (
                <motion.div key={item.link.id} variants={linkItem} className="lg:col-span-2">
                  <ContactFormWidget
                    linkId={item.link.id}
                    title={item.link.title}
                    description={cfMeta?.description}
                    buttonClasses={widgetClasses}
                    buttonColor={buttonColor}
                    buttonTextColor={isOutline ? buttonColor : buttonTextColor}
                    isOutline={isOutline}
                  />
                </motion.div>
              );
            }

            if (item.kind === "event") {
              const evMeta = item.link.metadata as { eventDate?: string; location?: string; description?: string } | null | undefined;
              const evDate = evMeta?.eventDate ? new Date(evMeta.eventDate) : null;
              const evBg = isOutline ? "transparent" : buttonColor;
              const evFg = isOutline ? buttonColor : buttonTextColor;
              const evHasUrl = item.link.url && item.link.url !== "#" && item.link.url !== "#event";
              const EvWrapper = evHasUrl ? motion.a : motion.div;
              const evWrapperProps = evHasUrl ? { href: `/go/${item.link.id}`, target: "_blank", rel: "noopener noreferrer", onClick: () => trackLinkClick(item.link.id, "event") } : {};
              return (
                <EvWrapper
                  key={item.link.id}
                  variants={linkItem}
                  className={`w-full overflow-hidden lg:col-span-2 ${widgetClasses} ${evHasUrl ? "cursor-pointer" : ""}`}
                  style={{
                    backgroundColor: isOutline ? "transparent" : evBg,
                    color: evFg,
                    borderColor: isOutline ? evFg : undefined,
                    borderWidth: isOutline ? "2px" : undefined,
                    borderStyle: isOutline ? "solid" : undefined,
                  }}
                  whileHover={evHasUrl ? { y: -3, scale: 1.01 } : undefined}
                  whileTap={evHasUrl ? { scale: 0.98 } : undefined}
                  transition={evHasUrl ? { type: "spring", stiffness: 400, damping: 20 } : undefined}
                  {...evWrapperProps}
                >
                  {item.link.thumbnailUrl && (
                    <div className="relative w-full aspect-[16/9]">
                      <Image src={getImageUrl(item.link.thumbnailUrl, 672)} alt={item.link.title || "Bağlantı görseli"} fill className="object-cover" sizes="(max-width: 768px) 100vw, 672px" />
                      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
                    </div>
                  )}
                  <div className="px-4 py-3 flex items-center gap-3">
                    {evDate && (
                      <div className="flex flex-col items-center flex-shrink-0">
                        <span className="text-[10px] font-bold uppercase opacity-70">{evDate.toLocaleDateString("tr-TR", { month: "short" })}</span>
                        <span className="text-2xl font-extrabold leading-none">{evDate.getDate()}</span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold">{item.link.title}</p>
                      {evMeta?.location && <p className="text-xs opacity-60 mt-0.5">{evMeta.location}</p>}
                      {evMeta?.description && <p className="text-xs opacity-50 mt-0.5">{evMeta.description}</p>}
                    </div>
                  </div>
                </EvWrapper>
              );
            }

            if (item.kind === "music-link") {
              const mlMeta = item.link.metadata as { artist?: string; platformUrls?: Record<string, string> } | null | undefined;
              const mlBg = isOutline ? "transparent" : buttonColor;
              const mlFg = isOutline ? buttonColor : buttonTextColor;
              const platformLabels: Record<string, string> = {
                spotify: "Spotify", appleMusic: "Apple Music", youtubeMusic: "YouTube Music",
                deezer: "Deezer", tidal: "Tidal", amazonMusic: "Amazon Music", soundcloud: "SoundCloud",
              };
              const platformColors: Record<string, string> = {
                spotify: "#1DB954", appleMusic: "#FA2D48", youtubeMusic: "#FF0000",
                deezer: "#A238FF", tidal: "#000000", amazonMusic: "#25D1DA", soundcloud: "#FF5500",
              };
              const platforms = mlMeta?.platformUrls ? Object.entries(mlMeta.platformUrls) : [];
              return (
                <motion.div
                  key={item.link.id}
                  variants={linkItem}
                  className={`w-full overflow-hidden lg:col-span-2 ${widgetClasses}`}
                  style={{
                    backgroundColor: isOutline ? "transparent" : mlBg,
                    color: mlFg,
                    borderColor: isOutline ? mlFg : undefined,
                    borderWidth: isOutline ? "2px" : undefined,
                    borderStyle: isOutline ? "solid" : undefined,
                  }}
                >
                  {item.link.thumbnailUrl && (
                    <a
                      href={platforms.length > 0 ? platforms[0][1] : "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block relative w-full aspect-square max-h-48 cursor-pointer"
                    >
                      {isOwnStorageUrl(item.link.thumbnailUrl) ? (
                        <Image src={getImageUrl(item.link.thumbnailUrl, 672)} alt={item.link.title || "Bağlantı görseli"} fill className="object-cover" sizes="(max-width: 768px) 100vw, 672px" />
                      ) : (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img src={getImageUrl(item.link.thumbnailUrl, 672)} alt={item.link.title || "Bağlantı görseli"} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                      )}
                      <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent" />
                    </a>
                  )}
                  <div className="px-4 py-3">
                    <p className="text-sm font-semibold">{item.link.title}</p>
                    {mlMeta?.artist && <p className="text-xs opacity-60 mt-0.5">{mlMeta.artist}</p>}
                    {platforms.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {platforms.map(([key, url]) => (
                          <a
                            key={key}
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-full px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 transition-opacity"
                            style={{ backgroundColor: platformColors[key] || "#555" }}
                          >
                            {platformLabels[key] || key}
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            }

            if (item.kind === "map") {
              const mapMeta = item.link.metadata as { address?: string; directionsUrl?: string } | null | undefined;
              const mapAddr = mapMeta?.address || "";
              const mapEmbedUrl = mapAddr
                ? `https://www.google.com/maps?q=${encodeURIComponent(mapAddr)}&output=embed`
                : "";
              const mapDirectionsUrl = mapMeta?.directionsUrl || `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(mapAddr)}`;
              return (
                <motion.div
                  key={item.link.id}
                  variants={linkItem}
                  className={`w-full overflow-hidden lg:col-span-2 ${widgetClasses}`}
                  style={{
                    backgroundColor: isOutline ? "transparent" : buttonColor,
                    borderColor: isOutline ? buttonColor : undefined,
                    borderWidth: isOutline ? "2px" : undefined,
                    borderStyle: isOutline ? "solid" : undefined,
                  }}
                >
                  {mapEmbedUrl && (
                    <iframe
                      src={mapEmbedUrl}
                      title={`Harita: ${item.link.title || mapAddr}`}
                      className="w-full h-48 border-0"
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      allowFullScreen
                    />
                  )}
                  <div className="px-4 py-3 flex items-center gap-3">
                    <svg className="h-5 w-5 text-red-400 flex-shrink-0" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                    </svg>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold" style={{ color: isOutline ? buttonColor : buttonTextColor }}>
                        {item.link.title}
                      </p>
                      {mapAddr && (
                        <p className="text-xs opacity-60 truncate" style={{ color: isOutline ? buttonColor : buttonTextColor }}>
                          {mapAddr}
                        </p>
                      )}
                    </div>
                    <a
                      href={mapDirectionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1.5 rounded-full bg-blue-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-600 transition-colors flex-shrink-0"
                    >
                      <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="3 11 22 2 13 21 11 13 3 11" />
                      </svg>
                      Yol Tarifi
                    </a>
                  </div>
                </motion.div>
              );
            }

            // Email collect form
            if (item.link.type === "email-collect" && emailCollectionEnabled) {
              return (
                <motion.div key={item.link.id} variants={linkItem} className="lg:col-span-2 w-full">
                  <EmailSubscribeForm
                    username={user.username}
                    buttonColor={buttonColor}
                    buttonTextColor={isOutline ? buttonColor : buttonTextColor}
                    textColor={textColor}
                    buttonClasses={buttonClasses}
                    metadata={item.link.metadata as Record<string, string> | null}
                  />
                </motion.div>
              );
            }

            // YouTube video card
            if (item.link.type === "youtube") {
              const ytMeta = item.link.metadata as { videoId?: string } | null;
              const ytThumb = ytMeta?.videoId
                ? `https://img.youtube.com/vi/${ytMeta.videoId}/hqdefault.jpg`
                : item.link.thumbnailUrl;
              return (
                <motion.div key={item.link.id} variants={linkItem} className="lg:col-span-2">
                  <motion.a
                    href={`/go/${item.link.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full block overflow-hidden rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-2"
                    style={{
                      backgroundColor: isOutline ? "transparent" : buttonColor,
                      borderColor: isOutline ? buttonColor : undefined,
                      borderWidth: isOutline ? "2px" : undefined,
                      borderStyle: isOutline ? "solid" : undefined,
                    }}
                    onClick={() => trackLinkClick(item.link.id, "youtube")}
                    whileHover={{ y: -2 }}
                    transition={{ type: "spring", stiffness: 400, damping: 17 }}
                  >
                    {ytThumb && (
                      <div className="relative w-full aspect-video">
                        <img
                          src={ytThumb}
                          alt={item.link.title || "YouTube Video"}
                          className="absolute inset-0 w-full h-full object-cover"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-black/20" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="h-14 w-14 rounded-full bg-red-600 flex items-center justify-center shadow-lg shadow-black/30">
                            <svg className="h-6 w-6 text-white ml-0.5" viewBox="0 0 24 24" fill="currentColor">
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    )}
                    <div
                      className="px-4 py-3 flex items-center justify-between gap-3"
                      style={{ color: isOutline ? buttonColor : buttonTextColor }}
                    >
                      <span className="text-sm font-semibold truncate">{item.link.title || "YouTube Video"}</span>
                      <span className="text-[11px] opacity-60 flex-shrink-0">YouTube&apos;da izle</span>
                    </div>
                  </motion.a>
                </motion.div>
              );
            }

            // Exclusive content card
            if (item.kind === "exclusive-content") {
              return (
                <motion.div key={item.link.id} variants={linkItem} className="lg:col-span-2">
                  <ExclusiveContentCard
                    link={item.link}
                    buttonColor={buttonColor}
                    buttonTextColor={isOutline ? buttonColor : buttonTextColor}
                    textColor={isOutline ? buttonColor : buttonTextColor}
                    userId={user.id}
                  />
                </motion.div>
              );
            }

            // Skip email-collect if not enabled
            if (item.link.type === "email-collect") return null;

            const linkLayout = normalizeLayout((item.link.metadata as { size?: string } | null | undefined)?.size);
            const isGrid = linkLayout === "grid";
            return (
              <motion.div key={item.link.id} variants={linkItem} className={isGrid ? "lg:col-span-1" : "lg:col-span-2"}>
                <LinkButton
                  link={item.link}
                  buttonClasses={buttonClasses}
                  buttonColor={buttonColor}
                  buttonTextColor={isOutline ? buttonColor : buttonTextColor}
                  borderColor={isOutline ? buttonColor : undefined}
                />
              </motion.div>
            );
          })}
        </motion.div>

        {/* Branding with fade-in */}
        {showBranding && (
          <motion.a
            href={`/ref/${user.username}`}
            className="mt-12 text-sm opacity-40 hover:opacity-80 transition-all"
            style={{ color: textColor }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ duration: 0.6, delay: 0.8 }}
          >
            <span className="flex items-center gap-1.5 hover:text-brand-500 transition-colors">
              Powered by
              <img src="/logo-full.svg" alt="Tıkla" width={48} height={14} className={cn("h-3.5 w-auto inline-block brightness-0 opacity-70", isLightColor(backgroundColor) ? "" : "invert")} loading="lazy" />
            </span>
          </motion.a>
        )}
        </div>
      </div>
    </main>
  );
}
