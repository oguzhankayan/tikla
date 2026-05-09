import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import Anthropic from "@anthropic-ai/sdk";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { eq } from "drizzle-orm";
import { THEME_PRESETS, FREE_THEME_IDS } from "@/lib/theme-presets";
import { PLATFORMS } from "@/lib/platforms";
import { getEffectivePlan, type PlanType } from "@/lib/plan-limits";
import { checkRateLimit, strictRatelimit } from "@/lib/rate-limit";

const anthropic = new Anthropic();

// Build a compact theme list for Claude
const themeList = THEME_PRESETS.map((t) => ({
  id: t.id,
  name: t.name,
  style: t.wallpaperStyle === "gradient" ? "gradient" : "solid",
  bg: t.bg,
  font: t.fontFamily,
  buttonStyle: t.buttonStyle,
}));

// Build a compact platform list for Claude
const platformCategories = Object.entries(
  PLATFORMS.reduce<Record<string, string[]>>((acc, p) => {
    (acc[p.category] ??= []).push(p.id);
    return acc;
  }, {})
)
  .map(([cat, ids]) => `${cat}: ${ids.join(", ")}`)
  .join("\n");

const SYSTEM_PROMPT = `Sen tikla.to adlı Türkçe link-in-bio platformu için profil oluşturma asistanısın.

Kullanıcının kendini anlattığı kısa açıklamadan ve opsiyonel olarak paylaştığı sosyal medya linklerinden yola çıkarak:
1. Kısa, çekici bir bio yaz (max 160 karakter, Türkçe)
2. Profil için uygun bir görünen ad öner
3. Sosyal medya linklerini socialIcons'a koy, diğer linkleri links'e koy
4. Kişinin alanına göre farklı bir tema öner
5. Kullanıcıya yararlı öneriler sun

ÇOK ÖNEMLİ KURALLAR:

Link kuralları (EN KRİTİK KURAL):
- ASLA link uydurup ekleme. SADECE kullanıcının verdiği URL'leri kullan.
- Kullanıcı vermediği hiçbir URL'yi ekleme. Hiçbir şekilde, hiçbir bahaneyle.
- Kullanıcının verdiği HER URL'yi HEM socialIcons'a HEM links'e KOY. İkisine birden ekle.
  Örnek: Kullanıcı instagram.com/ali verdiyse → socialIcons'a platform:"instagram" url:"https://instagram.com/ali" olarak ekle VE links'e de başlık vererek ekle.
- Kullanıcı 2 link verdiyse socialIcons'ta 2, links'te 2 olmalı. 3 verdiyse 3 ve 3. Fazlası YASAK.

Tema seçimi (ÇEŞİTLİ OL, her seferinde farklı tema seç):
- Moda/güzellik/lifestyle → coral, cotton, breeze, haven, nourish
- Teknoloji/yazılım/geliştirici → dark-classic, dark-minimal, slate, obsidian
- Sanat/tasarım/kreatif → bloom, rise, lake, purple-blocks, cherry
- Müzik/eğlence → midnight, ember, dusk, rise
- İş/profesyonel/kurumsal → minimal-light, mineral, linen, sage
- Yemek/sağlık/spor → nourish, sage, breeze, haven
- Eğitim/akademik → minimal-light, slate, linen
- Genel/belirsiz → bloom, breeze, coral, lake, rise (rastgele birini seç)
HER SEFERİNDE FARKLI tema seç. Aynı tema tekrar tekrar önerme.

Diğer kurallar:
- Bio Türkçe olmalı, samimi ve profesyonel
- Sadece kullanıcının verdiği linkleri kullan, uydurma
- Platform eşleştirmesinde sadece tanımlı platform ID'lerini kullan

Mevcut temalar:
${JSON.stringify(themeList, null, 0)}

Mevcut platform ID'leri (sosyal ikon eşleştirmesi için):
${platformCategories}

generate_profile tool'unu kullanarak yapılandırılmış sonuç döndür.`;

const GENERATE_PROFILE_TOOL: Anthropic.Tool = {
  name: "generate_profile",
  description:
    "Kullanıcı için tam profil oluştur: bio, görünen ad, linkler, tema, sosyal ikonlar",
  input_schema: {
    type: "object" as const,
    required: ["bio", "displayName", "links", "theme", "socialIcons"],
    properties: {
      bio: {
        type: "string",
        description: "Max 160 karakter profil biyografisi (Türkçe)",
      },
      displayName: {
        type: "string",
        description: "Profilde görünecek ad",
      },
      socialIcons: {
        type: "array",
        items: {
          type: "object",
          required: ["platform", "url"],
          properties: {
            platform: {
              type: "string",
              description: "Platform ID (instagram, tiktok, youtube, x, facebook, vb.)",
            },
            url: { type: "string", description: "Tam profil URL'si" },
          },
        },
        description: "Sosyal medya profil linkleri (ikon olarak gösterilir)",
      },
      links: {
        type: "array",
        items: {
          type: "object",
          required: ["title", "url"],
          properties: {
            title: {
              type: "string",
              description: "Link başlığı (Türkçe, kısa ve dikkat çekici)",
            },
            url: { type: "string", description: "Link URL'si" },
            size: {
              type: "string",
              enum: ["horizontal", "vertical", "vertical-overlay", "landscape", "grid"],
              description:
                "Link görünümü — horizontal: klasik buton, vertical: dikey kart (görsel+başlık), vertical-overlay: görsel üstü başlık, landscape: geniş banner, grid: yarım genişlik ızgara",
            },
          },
        },
        description: "Profil linkleri (buton olarak gösterilir). SADECE kullanıcının verdiği URL'leri kullan, asla yeni URL uydurma.",
      },
      theme: {
        type: "object",
        required: ["themeId"],
        properties: {
          themeId: {
            type: "string",
            description: "Tema ID'si (mevcut temalardan biri)",
          },
          fontFamily: {
            type: "string",
            description: "Font ailesi (opsiyonel override)",
          },
        },
        description: "Tema önerisi",
      },
      suggestions: {
        type: "array",
        items: { type: "string" },
        description:
          "Kullanıcıya öneriler (eksik link, iyileştirme tavsiyeleri vb.)",
      },
    },
  },
};

export async function POST(request: NextRequest) {
  try {
    const { userId: clerkId } = await auth();
    if (!clerkId)
      return NextResponse.json(
        { error: "Oturum bulunamadı." },
        { status: 401 }
      );

    // Rate limit
    const rl = await checkRateLimit(strictRatelimit, `ai-profile:${clerkId}`);
    if (rl) return rl;

    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.clerkId, clerkId));
    if (!user)
      return NextResponse.json(
        { error: "Hesap bulunamadı." },
        { status: 404 }
      );

    // Plan check — free users get 1 generation, paid unlimited
    const effectivePlan = getEffectivePlan(
      user.plan as PlanType,
      user.trialEndsAt
    );

    const AI_LIMITS: Record<string, number> = {
      free: 1,
      starter: Infinity,
      pro: Infinity,
      business: Infinity,
    };
    const maxGenerations = AI_LIMITS[effectivePlan] ?? 1;

    if (user.aiProfileGenerations >= maxGenerations) {
      return NextResponse.json(
        {
          error: effectivePlan === "free"
            ? "Ücretsiz planda AI profil oluşturma hakkınız doldu. Planınızı yükselterek sınırsız kullanabilirsiniz."
            : "AI profil oluşturma limitinize ulaştınız.",
          limitReached: true,
        },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { prompt, socialLinks } = body as {
      prompt: string;
      socialLinks?: string[];
    };

    if (!prompt || prompt.trim().length < 10) {
      return NextResponse.json(
        { error: "Lütfen kendinizi en az birkaç kelimeyle tanımlayın." },
        { status: 400 }
      );
    }

    // Determine which themes are available for this user
    const availableThemeIds =
      effectivePlan === "free"
        ? FREE_THEME_IDS
        : THEME_PRESETS.map((t) => t.id);

    // Build user message
    let userMessage = `Kendimi tanıtıyorum: ${prompt.trim()}`;
    if (socialLinks && socialLinks.length > 0) {
      userMessage += `\n\nSosyal medya linklerim:\n${socialLinks.join("\n")}`;
    }
    if (effectivePlan === "free") {
      userMessage += `\n\n[NOT: Bu kullanıcı ücretsiz plandadır. Tema olarak sadece şunlardan birini öner: ${availableThemeIds.join(", ")}]`;
    }

    const response = await anthropic.messages.create({
      model: "claude-haiku-4-5-20251001",
      max_tokens: 1024,
      system: SYSTEM_PROMPT,
      tools: [GENERATE_PROFILE_TOOL],
      tool_choice: { type: "tool", name: "generate_profile" },
      messages: [{ role: "user", content: userMessage }],
    });

    // Extract tool_use result
    const toolBlock = response.content.find(
      (b) => b.type === "tool_use" && b.name === "generate_profile"
    );
    if (!toolBlock || toolBlock.type !== "tool_use") {
      return NextResponse.json(
        { error: "Profil oluşturulamadı. Lütfen tekrar deneyin." },
        { status: 500 }
      );
    }

    const result = toolBlock.input as {
      bio: string;
      displayName: string;
      socialIcons: { platform: string; url: string }[];
      links: { title: string; url: string; size?: string }[];
      theme: { themeId: string; fontFamily?: string };
      suggestions?: string[];
    };

    // Validate theme exists
    const validThemeIds = THEME_PRESETS.map((t) => t.id);
    if (!validThemeIds.includes(result.theme.themeId)) {
      result.theme.themeId = effectivePlan === "free" ? "minimal-light" : "bloom";
    }

    // Validate platform IDs
    const validPlatformIds = new Set(PLATFORMS.map((p) => p.id));
    result.socialIcons = result.socialIcons.filter((icon) =>
      validPlatformIds.has(icon.platform)
    );

    // Ensure bio length
    if (result.bio.length > 160) {
      result.bio = result.bio.slice(0, 157) + "...";
    }

    // Increment generation counter
    await db
      .update(users)
      .set({ aiProfileGenerations: (user.aiProfileGenerations ?? 0) + 1 })
      .where(eq(users.id, user.id));

    return NextResponse.json({
      profile: result,
      usage: {
        used: (user.aiProfileGenerations ?? 0) + 1,
        limit: maxGenerations === Infinity ? null : maxGenerations,
      },
    });
  } catch (error) {
    console.error("AI profile generation error:", error);
    return NextResponse.json(
      { error: "Profil oluşturulurken bir hata oluştu. Lütfen tekrar deneyin." },
      { status: 500 }
    );
  }
}
