export interface AppConfig {
  name: string;
  androidPackage: string;
  iosAppStoreUrl: string;
  universalLinkPrefix: string;
  icon: string;
  /** Native iOS URL scheme (e.g. "spotify://") — null if not publicly known */
  iosScheme?: string | null;
  /** Build a native deep link URL from a web URL — null means pass URL as-is */
  deepLinkPathBuilder?: ((url: string) => string | null) | null;
  /** Fallback web URL when app is not installed (e-commerce platforms) */
  iosFallbackUrl?: string;
  /** Additional domains beyond universalLinkPrefix for multi-domain platforms */
  universalLinkDomains?: string[];
}

export const APP_REGISTRY: Record<string, AppConfig> = {
  telegram: {
    name: "Telegram",
    androidPackage: "org.telegram.messenger",
    iosAppStoreUrl: "https://apps.apple.com/app/telegram-messenger/id686449807",
    universalLinkPrefix: "https://t.me/",
    icon: "send",
    iosScheme: "tg://",
    deepLinkPathBuilder: (url: string) => {
      const match = url.match(/t\.me\/([^/?#]+)/i);
      if (match) return `tg://resolve?domain=${match[1]}`;
      return null;
    },
  },
  whatsapp: {
    name: "WhatsApp",
    androidPackage: "com.whatsapp",
    iosAppStoreUrl: "https://apps.apple.com/app/whatsapp-messenger/id310633997",
    universalLinkPrefix: "https://wa.me/",
    icon: "message-circle",
    iosScheme: "whatsapp://",
    deepLinkPathBuilder: (url: string) => {
      const match = url.match(/wa\.me\/(\+?\d+)/i);
      if (match) return `whatsapp://send?phone=${match[1]}`;
      return null;
    },
  },
  youtube: {
    name: "YouTube",
    androidPackage: "com.google.android.youtube",
    iosAppStoreUrl: "https://apps.apple.com/app/youtube/id544007664",
    universalLinkPrefix: "https://youtube.com/",
    icon: "play",
    iosScheme: "youtube://",
    deepLinkPathBuilder: (url: string) => {
      // youtube.com/watch?v=VIDEO_ID or youtu.be/VIDEO_ID
      const longMatch = url.match(/[?&]v=([^&#]+)/);
      if (longMatch) return `youtube://watch?v=${longMatch[1]}`;
      const shortMatch = url.match(/youtu\.be\/([^?#]+)/);
      if (shortMatch) return `youtube://watch?v=${shortMatch[1]}`;
      return null;
    },
  },
  spotify: {
    name: "Spotify",
    androidPackage: "com.spotify.music",
    iosAppStoreUrl: "https://apps.apple.com/app/spotify-music-and-podcasts/id324684580",
    universalLinkPrefix: "https://open.spotify.com/",
    icon: "music",
    iosScheme: "spotify://",
    deepLinkPathBuilder: (url: string) => {
      // open.spotify.com/track/xxx → spotify:/track/xxx
      const match = url.match(/open\.spotify\.com\/(.*)/i);
      if (match) return `spotify:/${match[1]}`;
      return null;
    },
  },
  instagram: {
    name: "Instagram",
    androidPackage: "com.instagram.android",
    iosAppStoreUrl: "https://apps.apple.com/app/instagram/id389801252",
    universalLinkPrefix: "https://instagram.com/",
    icon: "instagram",
    iosScheme: "instagram://",
    deepLinkPathBuilder: (url: string) => {
      const match = url.match(/instagram\.com\/([^/?#]+)/i);
      if (match && !["p", "reel", "stories", "explore"].includes(match[1])) {
        return `instagram://user?username=${match[1]}`;
      }
      return null;
    },
  },
  tiktok: {
    name: "TikTok",
    androidPackage: "com.zhiliaoapp.musically",
    iosAppStoreUrl: "https://apps.apple.com/app/tiktok/id835599320",
    universalLinkPrefix: "https://tiktok.com/",
    icon: "clapperboard",
    iosScheme: "snssdk1233://",
    deepLinkPathBuilder: (url: string) => {
      const match = url.match(/tiktok\.com\/@([^/?#]+)/i);
      if (match) return `snssdk1233://user/profile/${match[1]}`;
      return null;
    },
  },
  twitter: {
    name: "X (Twitter)",
    androidPackage: "com.twitter.android",
    iosAppStoreUrl: "https://apps.apple.com/app/x/id333903271",
    universalLinkPrefix: "https://x.com/",
    icon: "at-sign",
    iosScheme: "twitter://",
    deepLinkPathBuilder: (url: string) => {
      const match = url.match(/(?:twitter\.com|x\.com)\/([^/?#]+)/i);
      if (match && !["i", "search", "explore", "home", "settings"].includes(match[1])) {
        return `twitter://user?screen_name=${match[1]}`;
      }
      return null;
    },
  },
  twitch: {
    name: "Twitch",
    androidPackage: "tv.twitch.android.app",
    iosAppStoreUrl: "https://apps.apple.com/app/twitch-live-game-streaming/id460177396",
    universalLinkPrefix: "https://twitch.tv/",
    icon: "tv",
    iosScheme: "twitch://",
    deepLinkPathBuilder: (url: string) => {
      const match = url.match(/twitch\.tv\/([^/?#]+)/i);
      if (match && !["directory", "settings"].includes(match[1])) {
        return `twitch://stream/${match[1]}`;
      }
      return null;
    },
  },
  linkedin: {
    name: "LinkedIn",
    androidPackage: "com.linkedin.android",
    iosAppStoreUrl: "https://apps.apple.com/app/linkedin/id288429040",
    universalLinkPrefix: "https://linkedin.com/",
    icon: "briefcase",
    iosScheme: "linkedin://",
  },
  discord: {
    name: "Discord",
    androidPackage: "com.discord",
    iosAppStoreUrl: "https://apps.apple.com/app/discord/id985746746",
    universalLinkPrefix: "https://discord.com/",
    icon: "message-square",
    iosScheme: "discord://",
    deepLinkPathBuilder: (url: string) => {
      const match = url.match(/(?:discord\.gg|discord\.com\/invite)\/([^/?#]+)/i);
      if (match) return `discord://invite/${match[1]}`;
      return null;
    },
  },
  facebook: {
    name: "Facebook",
    androidPackage: "com.facebook.katana",
    iosAppStoreUrl: "https://apps.apple.com/app/facebook/id284882215",
    universalLinkPrefix: "https://facebook.com/",
    icon: "facebook",
    iosScheme: "fb://",
    universalLinkDomains: ["facebook.com", "www.facebook.com", "m.facebook.com", "fb.com"],
    deepLinkPathBuilder: (url: string) => {
      // facebook.com/profile.php?id=ID → fb://profile?id=ID
      const idMatch = url.match(/profile\.php\?id=(\d+)/);
      if (idMatch) return `fb://profile?id=${idMatch[1]}`;
      return null;
    },
  },
  snapchat: {
    name: "Snapchat",
    androidPackage: "com.snapchat.android",
    iosAppStoreUrl: "https://apps.apple.com/app/snapchat/id447188370",
    universalLinkPrefix: "https://snapchat.com/",
    icon: "ghost",
    iosScheme: "snapchat://",
    universalLinkDomains: ["snapchat.com", "www.snapchat.com", "t.snapchat.com"],
    deepLinkPathBuilder: (url: string) => {
      const match = url.match(/snapchat\.com\/add\/([^/?#]+)/i);
      if (match) return `snapchat://add/${match[1]}`;
      return null;
    },
  },
  pinterest: {
    name: "Pinterest",
    androidPackage: "com.pinterest",
    iosAppStoreUrl: "https://apps.apple.com/app/pinterest/id429047995",
    universalLinkPrefix: "https://pinterest.com/",
    icon: "pin",
    iosScheme: "pinterest://",
    universalLinkDomains: ["pinterest.com", "www.pinterest.com", "tr.pinterest.com", "pin.it"],
    deepLinkPathBuilder: (url: string) => {
      const pinMatch = url.match(/pinterest\.com\/pin\/([^/?#]+)/i);
      if (pinMatch) return `pinterest://pin/${pinMatch[1]}/`;
      const userMatch = url.match(/pinterest\.com\/([^/?#]+)/i);
      if (userMatch && !["pin", "search", "categories", "topics"].includes(userMatch[1])) {
        return `pinterest://user/${userMatch[1]}/`;
      }
      return null;
    },
  },
  reddit: {
    name: "Reddit",
    androidPackage: "com.reddit.frontpage",
    iosAppStoreUrl: "https://apps.apple.com/app/reddit/id1064216828",
    universalLinkPrefix: "https://reddit.com/",
    icon: "message-circle",
    iosScheme: "reddit://",
    universalLinkDomains: ["reddit.com", "www.reddit.com", "old.reddit.com"],
    deepLinkPathBuilder: (url: string) => {
      const subMatch = url.match(/reddit\.com\/r\/([^/?#]+)/i);
      if (subMatch) return `reddit://reddit.com/r/${subMatch[1]}`;
      const userMatch = url.match(/reddit\.com\/user\/([^/?#]+)/i);
      if (userMatch) return `reddit://reddit.com/user/${userMatch[1]}`;
      return null;
    },
  },
  threads: {
    name: "Threads",
    androidPackage: "com.instagram.barcelona",
    iosAppStoreUrl: "https://apps.apple.com/app/threads-an-instagram-app/id6446901002",
    universalLinkPrefix: "https://threads.net/",
    icon: "at-sign",
    iosScheme: "barcelona://",
    universalLinkDomains: ["threads.net", "www.threads.net"],
  },
  soundcloud: {
    name: "SoundCloud",
    androidPackage: "com.soundcloud.android",
    iosAppStoreUrl: "https://apps.apple.com/app/soundcloud/id336353151",
    universalLinkPrefix: "https://soundcloud.com/",
    icon: "music",
    iosScheme: "soundcloud://",
    deepLinkPathBuilder: (url: string) => {
      const match = url.match(/soundcloud\.com\/([^?#]+)/i);
      if (match) return `soundcloud://sounds:${match[1]}`;
      return null;
    },
  },
  applemusic: {
    name: "Apple Music",
    androidPackage: "com.apple.android.music",
    iosAppStoreUrl: "https://apps.apple.com/app/apple-music/id1108187390",
    universalLinkPrefix: "https://music.apple.com/",
    icon: "music",
    iosScheme: "music://",
    universalLinkDomains: ["music.apple.com", "itunes.apple.com"],
    deepLinkPathBuilder: (url: string) => {
      const match = url.match(/music\.apple\.com\/(.*)/i);
      if (match) return `music://music.apple.com/${match[1]}`;
      return null;
    },
  },
  youtubemusic: {
    name: "YouTube Music",
    androidPackage: "com.google.android.apps.youtube.music",
    iosAppStoreUrl: "https://apps.apple.com/app/youtube-music/id1017492454",
    universalLinkPrefix: "https://music.youtube.com/",
    icon: "music",
    iosScheme: "youtubemusic://",
    universalLinkDomains: ["music.youtube.com"],
  },
  deezer: {
    name: "Deezer",
    androidPackage: "deezer.android.app",
    iosAppStoreUrl: "https://apps.apple.com/app/deezer-music-podcast-player/id292738169",
    universalLinkPrefix: "https://deezer.com/",
    icon: "music",
    iosScheme: "deezer://",
    universalLinkDomains: ["deezer.com", "www.deezer.com", "deezer.page.link"],
    deepLinkPathBuilder: (url: string) => {
      const match = url.match(/deezer\.com\/(track|album|artist|playlist)\/(\d+)/i);
      if (match) return `deezer://www.deezer.com/${match[1]}/${match[2]}`;
      return null;
    },
  },
  steam: {
    name: "Steam",
    androidPackage: "com.valvesoftware.android.steam.community",
    iosAppStoreUrl: "https://apps.apple.com/app/steam-mobile/id495369748",
    universalLinkPrefix: "https://store.steampowered.com/",
    icon: "gamepad-2",
    iosScheme: "steam://",
    universalLinkDomains: ["store.steampowered.com", "steamcommunity.com"],
    deepLinkPathBuilder: (url: string) => {
      const profileMatch = url.match(/steamcommunity\.com\/id\/([^/?#]+)/i);
      if (profileMatch) return `steam://url/SteamIDPage/${profileMatch[1]}`;
      const appMatch = url.match(/store\.steampowered\.com\/app\/(\d+)/i);
      if (appMatch) return `steam://store/${appMatch[1]}`;
      return null;
    },
  },
  strava: {
    name: "Strava",
    androidPackage: "com.strava",
    iosAppStoreUrl: "https://apps.apple.com/app/strava-run-ride-hike/id426826309",
    universalLinkPrefix: "https://strava.com/",
    icon: "bike",
    iosScheme: "strava://",
    universalLinkDomains: ["strava.com", "www.strava.com"],
    deepLinkPathBuilder: (url: string) => {
      const activityMatch = url.match(/strava\.com\/activities\/(\d+)/i);
      if (activityMatch) return `strava://activities/${activityMatch[1]}`;
      return null;
    },
  },
  tumblr: {
    name: "Tumblr",
    androidPackage: "com.tumblr",
    iosAppStoreUrl: "https://apps.apple.com/app/tumblr-fandom-art-chaos/id305343404",
    universalLinkPrefix: "https://tumblr.com/",
    icon: "pen-tool",
    iosScheme: "tumblr://",
    universalLinkDomains: ["tumblr.com", "www.tumblr.com"],
    deepLinkPathBuilder: (url: string) => {
      const match = url.match(/tumblr\.com\/([^/?#]+)/i);
      if (match && !["search", "explore", "tagged", "login", "register", "settings"].includes(match[1])) {
        return `tumblr://x-callback-url/blog?blogName=${match[1]}`;
      }
      return null;
    },
  },
  kick: {
    name: "Kick",
    androidPackage: "com.kick.app",
    iosAppStoreUrl: "https://apps.apple.com/app/kick-livestream/id6473838879",
    universalLinkPrefix: "https://kick.com/",
    icon: "tv",
    iosScheme: null,
    universalLinkDomains: ["kick.com", "www.kick.com"],
  },
  bluesky: {
    name: "Bluesky",
    androidPackage: "xyz.blueskyweb.app",
    iosAppStoreUrl: "https://apps.apple.com/app/bluesky-social/id6444370199",
    universalLinkPrefix: "https://bsky.app/",
    icon: "cloud",
    iosScheme: "bluesky://",
    universalLinkDomains: ["bsky.app"],
    deepLinkPathBuilder: (url: string) => {
      const profileMatch = url.match(/bsky\.app\/profile\/([^/?#]+)/i);
      if (profileMatch) return `bluesky://profile/${profileMatch[1]}`;
      return null;
    },
  },
  vk: {
    name: "VK",
    androidPackage: "com.vkontakte.android",
    iosAppStoreUrl: "https://apps.apple.com/app/vk/id564177498",
    universalLinkPrefix: "https://vk.com/",
    icon: "users",
    iosScheme: "vk://",
    universalLinkDomains: ["vk.com", "m.vk.com"],
    deepLinkPathBuilder: (url: string) => {
      const match = url.match(/vk\.com\/([^/?#]+)/i);
      if (match && !["feed", "friends", "groups", "im", "settings"].includes(match[1])) {
        return `vk://vk.com/${match[1]}`;
      }
      return null;
    },
  },
  slack: {
    name: "Slack",
    androidPackage: "com.Slack",
    iosAppStoreUrl: "https://apps.apple.com/app/slack/id618783545",
    universalLinkPrefix: "https://slack.com/",
    icon: "hash",
    iosScheme: "slack://",
    universalLinkDomains: ["slack.com", "app.slack.com"],
  },
  skype: {
    name: "Skype",
    androidPackage: "com.skype.raider",
    iosAppStoreUrl: "https://apps.apple.com/app/skype/id304878510",
    universalLinkPrefix: "https://join.skype.com/",
    icon: "phone",
    iosScheme: "skype://",
    universalLinkDomains: ["join.skype.com", "skype.com"],
    deepLinkPathBuilder: (url: string) => {
      const match = url.match(/join\.skype\.com\/([^/?#]+)/i);
      if (match) return `skype://join?url=${encodeURIComponent(url)}`;
      return null;
    },
  },
  zoom: {
    name: "Zoom",
    androidPackage: "us.zoom.videomeetings",
    iosAppStoreUrl: "https://apps.apple.com/app/zoom/id546505307",
    universalLinkPrefix: "https://zoom.us/",
    icon: "video",
    iosScheme: "zoomus://",
    universalLinkDomains: ["zoom.us", "us02web.zoom.us", "us04web.zoom.us", "us05web.zoom.us", "us06web.zoom.us"],
    deepLinkPathBuilder: (url: string) => {
      const match = url.match(/zoom\.us\/j\/(\d+)/i);
      if (match) return `zoomus://zoom.us/join?confno=${match[1]}`;
      return null;
    },
  },
  notion: {
    name: "Notion",
    androidPackage: "notion.id",
    iosAppStoreUrl: "https://apps.apple.com/app/notion-notes-docs-tasks/id1232780281",
    universalLinkPrefix: "https://notion.so/",
    icon: "file-text",
    iosScheme: null,
    universalLinkDomains: ["notion.so", "www.notion.so"],
  },
  github: {
    name: "GitHub",
    androidPackage: "com.github.android",
    iosAppStoreUrl: "https://apps.apple.com/app/github/id1477376905",
    universalLinkPrefix: "https://github.com/",
    icon: "code",
    iosScheme: null,
    universalLinkDomains: ["github.com"],
  },
  behance: {
    name: "Behance",
    androidPackage: "com.behance.behance",
    iosAppStoreUrl: "https://apps.apple.com/app/behance-creative-portfolios/id489667151",
    universalLinkPrefix: "https://behance.net/",
    icon: "palette",
    iosScheme: null,
    universalLinkDomains: ["behance.net", "www.behance.net"],
  },
  goodreads: {
    name: "Goodreads",
    androidPackage: "com.goodreads.android",
    iosAppStoreUrl: "https://apps.apple.com/app/goodreads-book-reviews/id355833469",
    universalLinkPrefix: "https://goodreads.com/",
    icon: "book-open",
    iosScheme: "goodreads://",
    universalLinkDomains: ["goodreads.com", "www.goodreads.com"],
  },
  tidal: {
    name: "Tidal",
    androidPackage: "com.aspiro.TIDAL",
    iosAppStoreUrl: "https://apps.apple.com/app/tidal-music/id913943275",
    universalLinkPrefix: "https://tidal.com/",
    icon: "music",
    iosScheme: null,
    universalLinkDomains: ["tidal.com", "listen.tidal.com"],
  },
  bandcamp: {
    name: "Bandcamp",
    androidPackage: "com.bandcamp.android",
    iosAppStoreUrl: "https://apps.apple.com/app/bandcamp/id706408639",
    universalLinkPrefix: "https://bandcamp.com/",
    icon: "music",
    iosScheme: null,
    universalLinkDomains: ["bandcamp.com"],
  },
  audiomack: {
    name: "Audiomack",
    androidPackage: "com.audiomack",
    iosAppStoreUrl: "https://apps.apple.com/app/audiomack-download-new-music/id921765888",
    universalLinkPrefix: "https://audiomack.com/",
    icon: "music",
    iosScheme: null,
    universalLinkDomains: ["audiomack.com"],
  },
  etsy: {
    name: "Etsy",
    androidPackage: "com.etsy.android",
    iosAppStoreUrl: "https://apps.apple.com/app/etsy-custom-creative-goods/id477128284",
    universalLinkPrefix: "https://etsy.com/",
    icon: "shopping-bag",
    iosScheme: null,
    universalLinkDomains: ["etsy.com", "www.etsy.com"],
  },
  crunchyroll: {
    name: "Crunchyroll",
    androidPackage: "com.crunchyroll.crunchyroid",
    iosAppStoreUrl: "https://apps.apple.com/app/crunchyroll/id329913454",
    universalLinkPrefix: "https://crunchyroll.com/",
    icon: "tv",
    iosScheme: null,
    universalLinkDomains: ["crunchyroll.com", "www.crunchyroll.com"],
  },
  myanimelist: {
    name: "MyAnimeList",
    androidPackage: "net.myanimelist.app",
    iosAppStoreUrl: "https://apps.apple.com/app/myanimelist-official/id1469330778",
    universalLinkPrefix: "https://myanimelist.net/",
    icon: "tv",
    iosScheme: null,
    universalLinkDomains: ["myanimelist.net"],
  },
  xbox: {
    name: "Xbox",
    androidPackage: "com.microsoft.xboxone.smartglass",
    iosAppStoreUrl: "https://apps.apple.com/app/xbox/id736179781",
    universalLinkPrefix: "https://xbox.com/",
    icon: "gamepad-2",
    iosScheme: null,
    universalLinkDomains: ["xbox.com", "www.xbox.com"],
  },
  playstation: {
    name: "PlayStation",
    androidPackage: "com.scee.psxandroid",
    iosAppStoreUrl: "https://apps.apple.com/app/playstation-app/id410896080",
    universalLinkPrefix: "https://playstation.com/",
    icon: "gamepad-2",
    iosScheme: null,
    universalLinkDomains: ["playstation.com", "www.playstation.com", "store.playstation.com"],
  },

  // ── TÜRK E-TİCARET & SERVİS PLATFORMLARI ───────────────────────

  trendyol: {
    name: "Trendyol",
    androidPackage: "trendyol.com",
    iosAppStoreUrl: "https://apps.apple.com/tr/app/trendyol/id524362642",
    universalLinkPrefix: "https://trendyol.com/",
    icon: "shopping-bag",
    iosScheme: "ty://",
    iosFallbackUrl: "https://www.trendyol.com",
    universalLinkDomains: ["trendyol.com", "ty.gl", "m.trendyol.com"],
    deepLinkPathBuilder: null,
  },

  hepsiburada: {
    name: "Hepsiburada",
    androidPackage: "com.pozitron.hepsiburada",
    iosAppStoreUrl: "https://apps.apple.com/tr/app/hepsiburada/id591753574",
    universalLinkPrefix: "https://hepsiburada.com/",
    icon: "shopping-cart",
    iosScheme: "hepsiburada://",
    iosFallbackUrl: "https://www.hepsiburada.com",
    universalLinkDomains: ["hepsiburada.com", "www.hepsiburada.com"],
    deepLinkPathBuilder: null,
  },

  amazon_tr: {
    name: "Amazon",
    androidPackage: "com.amazon.mShop.android.shopping",
    iosAppStoreUrl: "https://apps.apple.com/tr/app/amazon-shopping/id297606951",
    universalLinkPrefix: "https://amazon.com.tr/",
    icon: "package",
    iosScheme: "com.amazon.mobile.shopping.web://",
    iosFallbackUrl: "https://www.amazon.com.tr",
    universalLinkDomains: ["amazon.com.tr", "www.amazon.com.tr", "amzn.to", "amzn.eu"],
    deepLinkPathBuilder: (url: string) => {
      // amazon.com.tr/dp/ASIN → com.amazon.mobile.shopping.web://amazon.com.tr/dp/ASIN
      // Affiliate parametreleri (tag=, linkCode=) URL'de korunuyor
      return url.replace(
        /^https?:\/\/(www\.)?amazon\.com\.tr/,
        "com.amazon.mobile.shopping.web://amazon.com.tr",
      );
    },
  },

  n11: {
    name: "n11",
    androidPackage: "com.n11.android",
    iosAppStoreUrl: "https://apps.apple.com/tr/app/n11-com/id648771140",
    universalLinkPrefix: "https://n11.com/",
    icon: "tag",
    iosScheme: "n11://",
    iosFallbackUrl: "https://www.n11.com",
    universalLinkDomains: ["n11.com", "www.n11.com"],
    deepLinkPathBuilder: null,
  },

  ciceksepeti: {
    name: "Çiçeksepeti",
    androidPackage: "com.ciceksepeti.mobile",
    iosAppStoreUrl: "https://apps.apple.com/tr/app/çiçeksepeti/id497177491",
    universalLinkPrefix: "https://ciceksepeti.com/",
    icon: "flower",
    iosScheme: "ciceksepeti://",
    iosFallbackUrl: "https://www.ciceksepeti.com",
    universalLinkDomains: ["ciceksepeti.com", "www.ciceksepeti.com"],
    deepLinkPathBuilder: null,
  },

  boyner: {
    name: "Boyner",
    androidPackage: "com.mobisoft.boyner",
    iosAppStoreUrl: "https://apps.apple.com/tr/app/boyner-alışveriş/id496268872",
    universalLinkPrefix: "https://boyner.com.tr/",
    icon: "shopping-bag",
    iosScheme: "boyner://",
    iosFallbackUrl: "https://www.boyner.com.tr",
    universalLinkDomains: ["boyner.com.tr", "www.boyner.com.tr"],
    deepLinkPathBuilder: null,
  },

  lcwaikiki: {
    name: "LC Waikiki",
    androidPackage: "com.lcwaikiki.android",
    iosAppStoreUrl: "https://apps.apple.com/tr/app/lcw/id1036480141",
    universalLinkPrefix: "https://lcw.com/",
    icon: "shirt",
    iosScheme: "lcwaikiki://",
    iosFallbackUrl: "https://www.lcw.com",
    universalLinkDomains: ["lcw.com", "www.lcw.com", "lcwaikiki.com", "www.lcwaikiki.com"],
    deepLinkPathBuilder: null,
  },

  sahibinden: {
    name: "Sahibinden",
    androidPackage: "com.sahibinden.android",
    iosAppStoreUrl: "https://apps.apple.com/tr/app/sahibinden/id540648404",
    universalLinkPrefix: "https://sahibinden.com/",
    icon: "tag",
    iosScheme: "sahibinden://",
    iosFallbackUrl: "https://www.sahibinden.com",
    universalLinkDomains: ["sahibinden.com", "www.sahibinden.com"],
    deepLinkPathBuilder: null,
  },

  // ── TÜRK SERVİS PLATFORMLARI ───────────────────────────────────

  getir: {
    name: "Getir",
    androidPackage: "com.getir.getirapp",
    iosAppStoreUrl: "https://apps.apple.com/tr/app/getir/id995280265",
    universalLinkPrefix: "https://getir.com/",
    icon: "shopping-basket",
    iosScheme: "getir://",
    iosFallbackUrl: "https://www.getir.com",
    universalLinkDomains: ["getir.com", "www.getir.com"],
    deepLinkPathBuilder: null,
  },

  yemeksepeti: {
    name: "Yemeksepeti",
    androidPackage: "com.inovel.app.yemeksepeti",
    iosAppStoreUrl: "https://apps.apple.com/tr/app/yemeksepeti/id373034841",
    universalLinkPrefix: "https://yemeksepeti.com/",
    icon: "utensils",
    iosScheme: "yemeksepeti://",
    iosFallbackUrl: "https://www.yemeksepeti.com",
    universalLinkDomains: ["yemeksepeti.com", "www.yemeksepeti.com"],
    deepLinkPathBuilder: null,
  },

  bitaksi: {
    name: "BiTaksi",
    androidPackage: "com.point.bitaksi",
    iosAppStoreUrl: "https://apps.apple.com/tr/app/bitaksi/id543222498",
    universalLinkPrefix: "https://bitaksi.com/",
    icon: "car",
    iosScheme: "bitaksi://",
    universalLinkDomains: ["bitaksi.com", "www.bitaksi.com"],
    deepLinkPathBuilder: null,
  },
};

export function detectPlatform(url: string): string | null {
  const urlLower = url.toLowerCase();

  // Check universalLinkDomains first (multi-domain platforms like e-commerce)
  for (const [platform, config] of Object.entries(APP_REGISTRY)) {
    if (config.universalLinkDomains) {
      for (const domain of config.universalLinkDomains) {
        if (urlLower.includes(domain)) {
          return platform;
        }
      }
    }
  }

  for (const [platform, config] of Object.entries(APP_REGISTRY)) {
    if (urlLower.includes(config.universalLinkPrefix.replace("https://", ""))) {
      return platform;
    }
  }

  // Additional URL pattern matching
  const patterns: Record<string, RegExp> = {
    telegram: /t\.me\//i,
    whatsapp: /wa\.me\/|whatsapp\.com/i,
    youtube: /youtube\.com\/|youtu\.be\//i,
    spotify: /spotify\.com\//i,
    instagram: /instagram\.com\/|instagr\.am\//i,
    tiktok: /tiktok\.com\//i,
    twitter: /twitter\.com\/|x\.com\//i,
    twitch: /twitch\.tv\//i,
    linkedin: /linkedin\.com\//i,
    discord: /discord\.com\/|discord\.gg\//i,
    facebook: /facebook\.com\/|fb\.com\//i,
    snapchat: /snapchat\.com\//i,
    pinterest: /pinterest\.com\/|pin\.it\//i,
    reddit: /reddit\.com\//i,
    threads: /threads\.net\//i,
    soundcloud: /soundcloud\.com\//i,
    applemusic: /music\.apple\.com\//i,
    youtubemusic: /music\.youtube\.com\//i,
    deezer: /deezer\.com\/|deezer\.page\.link\//i,
    steam: /steampowered\.com\/|steamcommunity\.com\//i,
    strava: /strava\.com\//i,
    tumblr: /tumblr\.com\//i,
    kick: /kick\.com\//i,
    bluesky: /bsky\.app\//i,
    vk: /vk\.com\//i,
    slack: /slack\.com\//i,
    skype: /skype\.com\/|join\.skype\.com\//i,
    zoom: /zoom\.us\//i,
    notion: /notion\.so\//i,
    github: /github\.com\//i,
    behance: /behance\.net\//i,
    goodreads: /goodreads\.com\//i,
    tidal: /tidal\.com\//i,
    bandcamp: /bandcamp\.com\//i,
    audiomack: /audiomack\.com\//i,
    etsy: /etsy\.com\//i,
    crunchyroll: /crunchyroll\.com\//i,
    myanimelist: /myanimelist\.net\//i,
    xbox: /xbox\.com\//i,
    playstation: /playstation\.com\//i,
    // Türk e-ticaret & servis
    trendyol: /trendyol\.com\/|ty\.gl\//i,
    hepsiburada: /hepsiburada\.com\//i,
    amazon_tr: /amazon\.com\.tr\/|amzn\.to\/|amzn\.eu\//i,
    n11: /n11\.com\//i,
    ciceksepeti: /ciceksepeti\.com\//i,
    boyner: /boyner\.com\.tr\//i,
    lcwaikiki: /lcw\.com\/|lcwaikiki\.com\//i,
    sahibinden: /sahibinden\.com\//i,
    getir: /getir\.com\//i,
    yemeksepeti: /yemeksepeti\.com\//i,
    bitaksi: /bitaksi\.com\//i,
  };

  for (const [platform, regex] of Object.entries(patterns)) {
    if (regex.test(urlLower)) return platform;
  }

  return null;
}

export function buildAndroidIntent(url: string, packageName: string): string {
  return `intent://${url.replace(/^https?:\/\//, "")}#Intent;scheme=https;package=${packageName};end`;
}

export function buildAndroidIntentWithFallback(
  url: string,
  packageName: string,
  fallbackUrl: string,
): string {
  const cleanUrl = url.replace(/^https?:\/\//, "");
  return [
    `intent://${cleanUrl}`,
    `#Intent`,
    `scheme=https`,
    `package=${packageName}`,
    `S.browser_fallback_url=${encodeURIComponent(fallbackUrl)}`,
    `end`,
  ].join(";");
}

/** Platforms that are e-commerce/service and should use fallback intents */
export const ECOMMERCE_PLATFORMS = new Set([
  "trendyol",
  "hepsiburada",
  "amazon_tr",
  "n11",
  "ciceksepeti",
  "boyner",
  "lcwaikiki",
  "sahibinden",
  "getir",
  "yemeksepeti",
  "bitaksi",
]);

/**
 * Build a native scheme deep link for the given URL and platform.
 * Returns null if no scheme/builder is available.
 */
export function buildNativeSchemeUrl(url: string, platform: string): string | null {
  const config = APP_REGISTRY[platform];
  if (!config) return null;

  // Try platform-specific deep link builder first
  if (config.deepLinkPathBuilder) {
    const deepLink = config.deepLinkPathBuilder(url);
    if (deepLink) return deepLink;
  }

  // Fallback: just use the scheme with the URL path
  if (config.iosScheme) {
    return config.iosScheme + url.replace(/^https?:\/\//, "");
  }

  return null;
}
