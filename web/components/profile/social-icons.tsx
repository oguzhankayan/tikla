"use client";

import { useState, useEffect, type ComponentType } from "react";
import {
  IconBrandInstagram,
  IconBrandSnapchat,
  IconBrandFacebook,
  IconBrandX,
  IconBrandTiktok,
  IconBrandYoutube,
  IconBrandPinterest,
  IconBrandReddit,
  IconBrandTumblr,
  IconBrandDiscord,
  IconBrandThreads,
  IconBrandBluesky,
  IconBrandMastodon,
  IconBrandVk,
  IconBrandLinkedin,
  IconBrandSkype,
  IconBrandTelegram,
  IconBrandWhatsapp,
  IconBrandSlack,
  IconBrandZoom,
  IconBrandNotion,
  IconBrandGithub,
  IconBrandBehance,
  IconBrandApple,
  IconBrandSpotify,
  IconBrandSoundcloud,
  IconBrandDeezer,
  IconBrandTidal,
  IconBrandBandcamp,
  IconBrandAmazon,
  IconBrandSteam,
  IconBrandTwitch,
  IconBrandKick,
  IconBrandXbox,
  IconBrandStrava,
  IconBrandTripadvisor,
  IconBrandEtsy,
  IconGlobe,
  IconMail,
  IconMusic,
} from "@tabler/icons-react";
import { getPlatformById } from "@/lib/platforms";
import { detectInAppClient } from "@/components/deep-link/detect-inapp";

type TablerIcon = ComponentType<{ size?: number; stroke?: number; className?: string; color?: string }>;

const TABLER_ICONS: Record<string, TablerIcon> = {
  instagram: IconBrandInstagram,
  snapchat: IconBrandSnapchat,
  facebook: IconBrandFacebook,
  x: IconBrandX,
  tiktok: IconBrandTiktok,
  youtube: IconBrandYoutube,
  pinterest: IconBrandPinterest,
  reddit: IconBrandReddit,
  tumblr: IconBrandTumblr,
  discord: IconBrandDiscord,
  threads: IconBrandThreads,
  bluesky: IconBrandBluesky,
  mastodon: IconBrandMastodon,
  vk: IconBrandVk,
  linkedin: IconBrandLinkedin,
  skype: IconBrandSkype,
  telegram: IconBrandTelegram,
  whatsapp: IconBrandWhatsapp,
  slack: IconBrandSlack,
  zoom: IconBrandZoom,
  notion: IconBrandNotion,
  github: IconBrandGithub,
  behance: IconBrandBehance,
  applemusic: IconBrandApple,
  spotify: IconBrandSpotify,
  soundcloud: IconBrandSoundcloud,
  youtubemusic: IconBrandYoutube,
  deezer: IconBrandDeezer,
  tidal: IconBrandTidal,
  bandcamp: IconBrandBandcamp,
  amazonmusic: IconBrandAmazon,
  steam: IconBrandSteam,
  twitch: IconBrandTwitch,
  kick: IconBrandKick,
  xbox: IconBrandXbox,
  playstation: IconBrandXbox, // closest gaming icon
  strava: IconBrandStrava,
  tripadvisor: IconBrandTripadvisor,
  etsy: IconBrandEtsy,
  website: IconGlobe,
  email: IconMail,
  audiomack: IconMusic,
};

interface SocialIcon {
  platform: string;
  url: string;
}

interface SocialIconsProps {
  icons: SocialIcon[];
  color?: string;
  size?: "sm" | "md" | "lg";
  userId?: string;
  deepLinksEnabled?: boolean;
  bgColor?: string;
}

function isDarkBackground(hex: string): boolean {
  const c = hex.replace("#", "");
  if (c.length < 6) return true;
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 < 128;
}

export function SocialIcons({ icons, size = "md", userId, deepLinksEnabled, bgColor }: SocialIconsProps) {
  const darkBg = bgColor ? isDarkBackground(bgColor) : true;
  const iconColor = darkBg ? "rgba(255,255,255,0.9)" : "rgba(0,0,0,0.85)";

  const [isInApp, setIsInApp] = useState(false);
  useEffect(() => {
    setIsInApp(detectInAppClient().isInApp);
  }, []);

  const iconSizes = {
    sm: 22,
    md: 26,
    lg: 30,
  };

  function getHref(url: string) {
    if (deepLinksEnabled && userId) {
      return `/go/url?url=${encodeURIComponent(url)}&uid=${encodeURIComponent(userId)}`;
    }
    return url;
  }

  return (
    <div className="flex items-center gap-3 flex-wrap justify-center">
      {icons.map((icon, index) => {
        const platform = getPlatformById(icon.platform);
        if (!platform) return null;

        const TablerIcon = TABLER_ICONS[icon.platform];
        const px = iconSizes[size];

        return (
          <a
            key={`${icon.platform}-${index}`}
            href={getHref(icon.url)}
            target={isInApp ? "_self" : "_blank"}
            rel="noopener noreferrer"
            className="flex items-center justify-center min-h-[44px] min-w-[44px] transition-opacity hover:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            aria-label={platform.name}
            onClick={isInApp ? (e) => { e.preventDefault(); window.location.href = getHref(icon.url); } : undefined}
          >
            {TablerIcon ? (
              <TablerIcon size={px} stroke={1.5} color={iconColor} />
            ) : (
              <img
                src={platform.iconUrl}
                alt={platform.name}
                width={px}
                height={px}
                className={platform.rasterIcon ? "rounded-md" : ""}
                loading="lazy"
                style={platform.rasterIcon
                  ? { opacity: 0.9, width: px, height: px }
                  : { filter: darkBg ? "brightness(0) invert(1)" : "brightness(0)", opacity: 0.9, width: px, height: px }
                }
              />
            )}
          </a>
        );
      })}
    </div>
  );
}
