import type { WeeklyStats } from "./getWeeklyStats";

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";
const BRAND_COLOR = "#6c47ff";
const BRAND_LIGHT = "#f0ecff";
const TEXT_PRIMARY = "#18181b";
const TEXT_SECONDARY = "#52525b";
const TEXT_MUTED = "#a1a1aa";

interface DigestTemplateInput {
  name: string;
  username: string;
  stats: WeeklyStats;
  unsubscribeToken: string;
}

export function getDigestSubject(totalClicks: number): string {
  return `\u{1F4CA} Bu hafta ${totalClicks.toLocaleString("tr-TR")} t\u0131klama ald\u0131n`;
}

export function generateUnsubscribeToken(
  userId: string,
  weekStart: string,
): string {
  return Buffer.from(`${userId}:${weekStart}`).toString("base64url");
}

export function parseUnsubscribeToken(
  token: string,
): { userId: string; weekStart: string } | null {
  try {
    const decoded = Buffer.from(token, "base64url").toString("utf-8");
    const [userId, weekStart] = decoded.split(":");
    if (!userId || !weekStart) return null;
    return { userId, weekStart };
  } catch {
    return null;
  }
}

function getGreeting(name: string, stats: WeeklyStats): string {
  const clicks = stats.totalClicks.toLocaleString("tr-TR");
  if (stats.changePercent > 0) {
    return `Bu hafta sayfan <strong>${clicks}</strong> t\u0131klama ald\u0131 \u2014 ge\u00e7en haftaya g\u00f6re <strong>%${Math.abs(stats.changePercent)}</strong> art\u0131\u015f \u{1F389}`;
  }
  if (stats.changePercent < 0) {
    return `Bu hafta sayfan <strong>${clicks}</strong> t\u0131klama ald\u0131 \u2014 ge\u00e7en haftaya g\u00f6re biraz d\u00fc\u015f\u00fc\u015f var.`;
  }
  return `Bu hafta sayfan <strong>${clicks}</strong> t\u0131klama ald\u0131.`;
}

function getInsight(stats: WeeklyStats): string {
  if (stats.changePercent > 20) {
    return "Harika bir hafta! Momentum devam ediyor. \u{1F680}";
  }
  if (stats.topLink && !stats.topLink.name.toLowerCase().includes("deep")) {
    return "En pop\u00fcler linkini deep link\u2019e \u00e7evirirsen d\u00f6n\u00fc\u015f\u00fcm\u00fcn artabilir.";
  }
  if (
    stats.plan === "free" &&
    stats.totalClicks > 50
  ) {
    return `Bu hafta ${stats.totalClicks} t\u0131klama ald\u0131n \u2014 Pro ile detayl\u0131 analytics g\u00f6rebilirsin.`;
  }
  return "";
}

function metricCard(
  title: string,
  value: string,
  subtitle: string,
): string {
  return `
    <td style="width:50%;padding:6px;">
      <div style="background:${BRAND_LIGHT};border-radius:12px;padding:20px;text-align:center;">
        <p style="font-size:11px;font-weight:600;color:${TEXT_MUTED};margin:0 0 8px 0;text-transform:uppercase;letter-spacing:0.5px;">${title}</p>
        <p style="font-size:24px;font-weight:800;color:${TEXT_PRIMARY};margin:0 0 4px 0;">${value}</p>
        <p style="font-size:12px;color:${TEXT_SECONDARY};margin:0;">${subtitle}</p>
      </div>
    </td>
  `;
}

export function renderDigestEmail({
  name,
  username,
  stats,
  unsubscribeToken,
}: DigestTemplateInput): string {
  const greeting = getGreeting(name, stats);
  const insight = getInsight(stats);

  const changeArrow =
    stats.changePercent > 0
      ? `\u25B2%${Math.abs(stats.changePercent)}`
      : stats.changePercent < 0
        ? `\u25BC%${Math.abs(stats.changePercent)}`
        : "=";
  const changeColor =
    stats.changePercent > 0
      ? "#16a34a"
      : stats.changePercent < 0
        ? "#dc2626"
        : TEXT_MUTED;

  const ctaText =
    stats.plan === "free"
      ? "Pro\u2019ya ge\u00e7, detayl\u0131 analytics g\u00f6r \u2192"
      : "Detayl\u0131 raporu g\u00f6r \u2192";
  const ctaHref =
    stats.plan === "free"
      ? `${BASE_URL}/pricing`
      : `${BASE_URL}/dashboard/analytics`;

  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Haftal\u0131k \u00d6zet</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:560px;margin:0 auto;padding:40px 16px;">

    <!-- Logo -->
    <div style="text-align:center;margin-bottom:32px;">
      <h1 style="font-size:28px;font-weight:700;background:linear-gradient(135deg,${BRAND_COLOR},#9775ff);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin:0;">T\u0131kla</h1>
    </div>

    <!-- Card -->
    <div style="background:#ffffff;border:1px solid #e4e4e7;border-radius:16px;padding:32px;margin-bottom:16px;">

      <!-- Greeting -->
      <p style="font-size:15px;color:${TEXT_PRIMARY};margin:0 0 4px 0;font-weight:600;">Merhaba ${name},</p>
      <p style="font-size:14px;color:${TEXT_SECONDARY};line-height:1.6;margin:0 0 24px 0;">${greeting}</p>

      <!-- Metrics 2x2 -->
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
        <tr>
          ${metricCard(
            "Toplam T\u0131klama",
            stats.totalClicks.toLocaleString("tr-TR"),
            `<span style="color:${changeColor};font-weight:600;">${changeArrow}</span> ge\u00e7en hft`,
          )}
          ${metricCard(
            "En \u00c7ok T\u0131klanan",
            stats.topLink?.name ?? "\u2014",
            stats.topLink
              ? `${stats.topLink.clicks.toLocaleString("tr-TR")} t\u0131klama`
              : "",
          )}
        </tr>
        <tr>
          ${metricCard(
            "Cihaz Da\u011f\u0131l\u0131m\u0131",
            "",
            `iOS: %${stats.deviceBreakdown.ios} &middot; Android: %${stats.deviceBreakdown.android} &middot; Desktop: %${stats.deviceBreakdown.desktop}`,
          )}
          ${metricCard(
            "Platform",
            "",
            `Instagram: %${stats.platformBreakdown.instagram} &middot; TikTok: %${stats.platformBreakdown.tiktok} &middot; Di\u011fer: %${stats.platformBreakdown.other}`,
          )}
        </tr>
      </table>

      ${
        insight
          ? `
      <!-- Insight -->
      <div style="background:#fffbeb;border:1px solid #fef3c7;border-radius:10px;padding:14px 16px;margin-top:20px;">
        <p style="font-size:13px;color:#92400e;margin:0;line-height:1.5;">${insight}</p>
      </div>
      `
          : ""
      }

      <!-- CTA -->
      <div style="text-align:center;margin-top:28px;">
        <a href="${ctaHref}" style="display:inline-block;background:${BRAND_COLOR};color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:12px;font-size:14px;font-weight:600;">
          ${ctaText}
        </a>
      </div>
    </div>

    <!-- Footer -->
    <p style="font-size:11px;color:${TEXT_MUTED};text-align:center;margin:24px 0 0 0;line-height:1.6;">
      Bu e-postay\u0131 almak istemiyorsan
      <a href="${BASE_URL}/unsubscribe?token=${unsubscribeToken}" style="color:${TEXT_MUTED};text-decoration:underline;">buradan devre d\u0131\u015f\u0131 b\u0131rakabilirsin</a>.
    </p>
    <p style="font-size:11px;color:${TEXT_MUTED};text-align:center;margin-top:8px;">
      \u00a9 ${new Date().getFullYear()} T\u0131kla. T\u00fcm haklar\u0131 sakl\u0131d\u0131r.
    </p>
  </div>
</body>
</html>`;
}

/** Simplified email for users with 0 clicks this week */
export function renderZeroClicksEmail({
  name,
  username,
  unsubscribeToken,
}: {
  name: string;
  username: string;
  unsubscribeToken: string;
}): string {
  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background:#f4f4f5;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:560px;margin:0 auto;padding:40px 16px;">
    <div style="text-align:center;margin-bottom:32px;">
      <h1 style="font-size:28px;font-weight:700;background:linear-gradient(135deg,${BRAND_COLOR},#9775ff);-webkit-background-clip:text;-webkit-text-fill-color:transparent;margin:0;">T\u0131kla</h1>
    </div>

    <div style="background:#ffffff;border:1px solid #e4e4e7;border-radius:16px;padding:32px;">
      <p style="font-size:15px;color:${TEXT_PRIMARY};margin:0 0 4px 0;font-weight:600;">Merhaba ${name},</p>
      <p style="font-size:14px;color:${TEXT_SECONDARY};line-height:1.6;margin:0 0 20px 0;">
        Bu hafta sayfana trafik gelmedi. Bio\u2019na tikla.to linkini ekledin mi?
      </p>

      <div style="background:#f4f4f5;border-radius:12px;padding:20px;margin-bottom:24px;">
        <p style="font-size:13px;font-weight:600;color:${TEXT_PRIMARY};margin:0 0 12px 0;">Kontrol listesi:</p>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0">
          <tr><td style="font-size:13px;color:${TEXT_SECONDARY};padding:4px 0;">\u2610 tikla.to/${username} linkini Instagram bio\u2019na ekle</td></tr>
          <tr><td style="font-size:13px;color:${TEXT_SECONDARY};padding:4px 0;">\u2610 Bir story\u2019de payla\u015f</td></tr>
          <tr><td style="font-size:13px;color:${TEXT_SECONDARY};padding:4px 0;">\u2610 TikTok profilini g\u00fcncelle</td></tr>
        </table>
      </div>

      <div style="text-align:center;">
        <a href="${BASE_URL}/${username}" style="display:inline-block;background:${BRAND_COLOR};color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:12px;font-size:14px;font-weight:600;">
          Sayfan\u0131 G\u00f6r\u00fcnt\u00fcle \u2192
        </a>
      </div>
    </div>

    <p style="font-size:11px;color:${TEXT_MUTED};text-align:center;margin:24px 0 0 0;line-height:1.6;">
      Bu e-postay\u0131 almak istemiyorsan
      <a href="${BASE_URL}/unsubscribe?token=${unsubscribeToken}" style="color:${TEXT_MUTED};text-decoration:underline;">buradan devre d\u0131\u015f\u0131 b\u0131rakabilirsin</a>.
    </p>
    <p style="font-size:11px;color:${TEXT_MUTED};text-align:center;margin-top:8px;">
      \u00a9 ${new Date().getFullYear()} T\u0131kla. T\u00fcm haklar\u0131 sakl\u0131d\u0131r.
    </p>
  </div>
</body>
</html>`;
}
