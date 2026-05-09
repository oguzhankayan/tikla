const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

// Design system colors
const BG = "#0f0f11";
const CARD_BG = "#1a1a1f";
const BORDER = "#2a2a35";
const ACCENT = "#7c3aed";
const TEXT_PRIMARY = "#ffffff";
const TEXT_SECONDARY = "#a1a1aa";
const FOOTER_COLOR = "#52525b";

interface BaseTemplateOptions {
  content: string;
  unsubscribeUrl?: string;
}

export function baseTemplate({ content, unsubscribeUrl }: BaseTemplateOptions): string {
  return `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background-color:${BG};font-family:-apple-system,'Segoe UI',sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:40px 16px 40px 16px;">

    <!-- Logo -->
    <div style="text-align:center;padding-bottom:32px;">
      <a href="${APP_URL}" style="text-decoration:none;">
        <img src="${APP_URL}/logo-full.svg" alt="tikla.to" height="32" style="height:32px;" />
      </a>
    </div>

    <!-- Content Card -->
    <div style="background:${CARD_BG};border-radius:16px;padding:40px;border:1px solid ${BORDER};">
      ${content}
    </div>

    <!-- Footer -->
    <div style="text-align:center;padding-top:32px;">
      <p style="margin:0 0 8px;font-size:13px;color:${FOOTER_COLOR};line-height:1.6;">
        tikla.to — T\u00fcrkiye'nin ilk deep link destekli bio link arac\u0131
      </p>
      ${unsubscribeUrl ? `<p style="margin:0 0 8px;font-size:12px;"><a href="${unsubscribeUrl}" style="color:${FOOTER_COLOR};text-decoration:underline;">E-posta tercihlerini y\u00f6net</a></p>` : ""}
      <p style="margin:0;font-size:12px;color:${FOOTER_COLOR};">
        \u00a9 ${new Date().getFullYear()} T\u0131kla. T\u00fcm haklar\u0131 sakl\u0131d\u0131r.
      </p>
    </div>

  </div>
</body>
</html>`;
}

export function button(text: string, href: string, color: string = ACCENT): string {
  return `<div style="text-align:center;margin-top:28px;">
  <a href="${href}" style="display:inline-block;background:${color};color:#ffffff;text-decoration:none;padding:14px 36px;border-radius:8px;font-size:15px;font-weight:600;">
    ${text}
  </a>
</div>`;
}

export function divider(): string {
  return `<div style="height:1px;background:${BORDER};margin:28px 0;"></div>`;
}

export function statBox(label: string, value: string): string {
  return `<td style="padding:6px;">
  <div style="background:${BG};border:1px solid ${BORDER};border-radius:12px;padding:16px;text-align:center;">
    <p style="font-size:11px;font-weight:600;color:${TEXT_SECONDARY};margin:0 0 6px;text-transform:uppercase;letter-spacing:0.5px;">${label}</p>
    <p style="font-size:22px;font-weight:800;color:${TEXT_PRIMARY};margin:0;">${value}</p>
  </div>
</td>`;
}

export function heading(emoji: string, text: string): string {
  return `<div style="text-align:center;margin-bottom:24px;">
  <div style="font-size:40px;margin-bottom:12px;">${emoji}</div>
  <h1 style="margin:0;font-size:22px;font-weight:700;color:${TEXT_PRIMARY};line-height:1.4;">${text}</h1>
</div>`;
}

export function paragraph(text: string, secondary = false): string {
  return `<p style="font-size:15px;color:${secondary ? TEXT_SECONDARY : TEXT_PRIMARY};line-height:1.7;margin:0 0 16px;">${text}</p>`;
}

export function smallText(text: string): string {
  return `<p style="font-size:13px;color:${TEXT_SECONDARY};line-height:1.6;margin:12px 0 0;">${text}</p>`;
}

export { APP_URL, BG, CARD_BG, BORDER, ACCENT, TEXT_PRIMARY, TEXT_SECONDARY, FOOTER_COLOR };
