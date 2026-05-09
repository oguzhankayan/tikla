import { Resend } from "resend";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

const FROM_EMAIL = "Tıkla <noreply@tikla.to>";

export async function sendWelcomeEmail(email: string, name: string) {
  if (!resend) {
    // Resend not configured — skip silently
    return;
  }

  const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";
  const BRAND = "#6c47ff";
  const BRAND_DARK = "#5636cc";
  const greeting = name ? `${name}, hoş geldin!` : "Hoş geldin!";

  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: email,
      subject: "Tıkla'ya Hoş Geldin! 🚀",
      html: `
<!DOCTYPE html>
<html lang="tr">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"></head>
<body style="margin:0;padding:0;background-color:#f8f8fa;font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <div style="max-width:560px;margin:0 auto;padding:40px 16px;">

    <!-- Logo -->
    <div style="text-align:center;margin-bottom:32px;">
      <a href="${APP_URL}" style="text-decoration:none;">
        <img src="${APP_URL}/icon-rounded.svg" alt="Tıkla" width="44" height="44" style="border-radius:12px;" />
      </a>
    </div>

    <!-- Main Card -->
    <div style="background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 1px 3px rgba(0,0,0,0.06);">

      <!-- Hero Banner -->
      <div style="background:linear-gradient(135deg,${BRAND} 0%,#9775ff 100%);padding:36px 32px;text-align:center;">
        <h1 style="margin:0;font-size:24px;font-weight:700;color:#ffffff;line-height:1.3;">
          ${greeting} 🎉
        </h1>
        <p style="margin:12px 0 0;font-size:15px;color:rgba(255,255,255,0.85);line-height:1.5;">
          Hesabın hazır. Bio sayfanı oluşturmaya hemen başla.
        </p>
      </div>

      <!-- Content -->
      <div style="padding:32px;">

        <!-- 3 Steps -->
        <p style="font-size:13px;font-weight:600;color:#18181b;margin:0 0 16px;text-transform:uppercase;letter-spacing:0.5px;">
          3 adımda hazır ol
        </p>

        <!-- Step 1 -->
        <div style="display:flex;align-items:flex-start;margin-bottom:16px;">
          <div style="flex-shrink:0;width:36px;height:36px;border-radius:10px;background:${BRAND}12;text-align:center;line-height:36px;font-size:14px;font-weight:700;color:${BRAND};margin-right:14px;">1</div>
          <div>
            <p style="margin:0;font-size:14px;font-weight:600;color:#18181b;">Profilini oluştur</p>
            <p style="margin:4px 0 0;font-size:13px;color:#71717a;line-height:1.5;">Fotoğrafını ekle, bio yaz, temayı seç.</p>
          </div>
        </div>

        <!-- Step 2 -->
        <div style="display:flex;align-items:flex-start;margin-bottom:16px;">
          <div style="flex-shrink:0;width:36px;height:36px;border-radius:10px;background:#10b98112;text-align:center;line-height:36px;font-size:14px;font-weight:700;color:#10b981;margin-right:14px;">2</div>
          <div>
            <p style="margin:0;font-size:14px;font-weight:600;color:#18181b;">Linklerini ekle</p>
            <p style="margin:4px 0 0;font-size:13px;color:#71717a;line-height:1.5;">Instagram, YouTube, Spotify — tüm linklerini tek sayfada topla.</p>
          </div>
        </div>

        <!-- Step 3 -->
        <div style="display:flex;align-items:flex-start;margin-bottom:24px;">
          <div style="flex-shrink:0;width:36px;height:36px;border-radius:10px;background:#f59e0b12;text-align:center;line-height:36px;font-size:14px;font-weight:700;color:#f59e0b;margin-right:14px;">3</div>
          <div>
            <p style="margin:0;font-size:14px;font-weight:600;color:#18181b;">Paylaş ve büyüt</p>
            <p style="margin:4px 0 0;font-size:13px;color:#71717a;line-height:1.5;">tikla.to/senin-linkin adresini bio'na ekle, tıklamaları takip et.</p>
          </div>
        </div>

        <!-- CTA Button -->
        <div style="text-align:center;">
          <a href="${APP_URL}/dashboard/my-tiklam" style="display:inline-block;background:${BRAND};color:#ffffff;text-decoration:none;padding:14px 40px;border-radius:14px;font-size:15px;font-weight:600;letter-spacing:0.2px;">
            Panele Git →
          </a>
        </div>
      </div>

      <!-- Divider -->
      <div style="height:1px;background:#f4f4f5;margin:0 32px;"></div>

      <!-- Pro Teaser -->
      <div style="padding:24px 32px;text-align:center;">
        <p style="margin:0 0 4px;font-size:14px;font-weight:600;color:#18181b;">
          ⚡ Deep link ile tıklamalarını 3x artır
        </p>
        <p style="margin:0 0 14px;font-size:13px;color:#71717a;line-height:1.5;">
          Linkler direkt uygulamada açılsın, dönüşüm oranın katlansın.
        </p>
        <a href="${APP_URL}/pricing" style="display:inline-block;background:#18181b;color:#ffffff;text-decoration:none;padding:10px 24px;border-radius:10px;font-size:13px;font-weight:600;">
          14 Gün Dene
        </a>
      </div>
    </div>

    <!-- Footer -->
    <div style="text-align:center;padding:24px 0 8px;">
      <p style="margin:0 0 8px;font-size:11px;color:#a1a1aa;">
        © ${new Date().getFullYear()} Tıkla. Tüm hakları saklıdır.
      </p>
      <div>
        <a href="${APP_URL}/help" style="font-size:11px;color:#a1a1aa;text-decoration:none;margin:0 8px;">Yardım</a>
        <a href="${APP_URL}/privacy" style="font-size:11px;color:#a1a1aa;text-decoration:none;margin:0 8px;">Gizlilik</a>
        <a href="${APP_URL}/terms" style="font-size:11px;color:#a1a1aa;text-decoration:none;margin:0 8px;">Şartlar</a>
      </div>
    </div>

  </div>
</body>
</html>
      `,
    });
  } catch (error) {
    console.error("Failed to send welcome email:", error);
  }
}
