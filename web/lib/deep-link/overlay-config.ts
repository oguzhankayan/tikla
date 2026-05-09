/**
 * Central platform-specific overlay instructions.
 * Arrow positions and animations in the overlay component remain untouched.
 */

export interface PlatformInstruction {
  icon: string;
  step1: string;
  step2: string | null;
  menuPosition: "top-right" | "bottom-right" | "bottom-center";
}

export type PlatformInstructionKey = `${string}_${"ios" | "android"}`;

const INSTRUCTIONS: Record<string, PlatformInstruction> = {
  instagram_ios: {
    icon: "•••",
    step1: "Sağ üstteki ••• simgesine dokun",
    step2: "\"Safari'de Aç\" seçeneğine dokun",
    menuPosition: "top-right",
  },
  instagram_android: {
    icon: "⋮",
    step1: "Sağ üstteki ⋮ simgesine dokun",
    step2: "\"Tarayıcıda Aç\" seçeneğine dokun",
    menuPosition: "top-right",
  },
  tiktok_ios: {
    icon: "⋯",
    step1: "Sağ üstteki ⋯ simgesine dokun",
    step2: "\"Tarayıcıda Aç\" seçeneğine dokun",
    menuPosition: "top-right",
  },
  tiktok_android: {
    icon: "⋯",
    step1: "Sağ üstteki ⋯ simgesine dokun",
    step2: "\"Varsayılan tarayıcıda aç\" seçeneğine dokun",
    menuPosition: "top-right",
  },
  twitter_ios: {
    icon: "Safari",
    step1: "Alt kısımdaki Safari simgesine dokun",
    step2: null,
    menuPosition: "bottom-right",
  },
  twitter_android: {
    icon: "⋮",
    step1: "Sağ üstteki ⋮ menüsüne dokun",
    step2: "\"Tarayıcıda Aç\" seçeneğine dokun",
    menuPosition: "top-right",
  },
  facebook_ios: {
    icon: "•••",
    step1: "Sağ üstteki ••• simgesine dokun",
    step2: "\"Tarayıcıda Aç\" seçeneğine dokun",
    menuPosition: "top-right",
  },
  facebook_android: {
    icon: "⋮",
    step1: "Sağ üstteki ⋮ simgesine dokun",
    step2: "\"Tarayıcıda Aç\" seçeneğine dokun",
    menuPosition: "top-right",
  },
  messenger_ios: {
    icon: "•••",
    step1: "Sağ üstteki ••• simgesine dokun",
    step2: "\"Tarayıcıda Aç\" seçeneğine dokun",
    menuPosition: "top-right",
  },
  messenger_android: {
    icon: "⋮",
    step1: "Sağ üstteki ⋮ simgesine dokun",
    step2: "\"Tarayıcıda Aç\" seçeneğine dokun",
    menuPosition: "top-right",
  },
  snapchat_ios: {
    icon: "↗",
    step1: "Alt kısımdaki paylaş (↗) simgesine dokun",
    step2: "\"Safari'de Aç\" seçeneğine dokun",
    menuPosition: "bottom-right",
  },
  snapchat_android: {
    icon: "⋮",
    step1: "Sağ üstteki ⋮ simgesine dokun",
    step2: "\"Tarayıcıda Aç\" seçeneğine dokun",
    menuPosition: "top-right",
  },
  linkedin_ios: {
    icon: "•••",
    step1: "Sağ üstteki ••• simgesine dokun",
    step2: "\"Safari'de Aç\" seçeneğine dokun",
    menuPosition: "top-right",
  },
  linkedin_android: {
    icon: "⋮",
    step1: "Sağ üstteki ⋮ simgesine dokun",
    step2: "\"Tarayıcıda Aç\" seçeneğine dokun",
    menuPosition: "top-right",
  },
  line_ios: {
    icon: "↗",
    step1: "Alt kısımdaki paylaş (↗) simgesine dokun",
    step2: "\"Safari'de Aç\" seçeneğine dokun",
    menuPosition: "bottom-right",
  },
  line_android: {
    icon: "⋮",
    step1: "Sağ üstteki ⋮ simgesine dokun",
    step2: "\"Diğer tarayıcıda aç\" seçeneğine dokun",
    menuPosition: "top-right",
  },
  unknown_ios: {
    icon: "•••",
    step1: "Sağ üstteki menü simgesine dokun",
    step2: "\"Tarayıcıda Aç\" seçeneğini seç",
    menuPosition: "top-right",
  },
  unknown_android: {
    icon: "⋮",
    step1: "Sağ üstteki ⋮ simgesine dokun",
    step2: "\"Tarayıcıda Aç\" seçeneğini seç",
    menuPosition: "top-right",
  },
};

/**
 * Get platform-specific overlay instructions.
 * @param sourceApp - The in-app browser app name (instagram, tiktok, twitter, etc.)
 * @param isIOS - Whether the device is iOS
 */
export function getPlatformInstructions(
  sourceApp: string | null,
  isIOS: boolean,
): PlatformInstruction {
  const os = isIOS ? "ios" : "android";
  const key = `${sourceApp || "unknown"}_${os}`;
  return INSTRUCTIONS[key] || INSTRUCTIONS[`unknown_${os}`];
}
