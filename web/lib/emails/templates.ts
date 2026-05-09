import {
  baseTemplate,
  button,
  divider,
  statBox,
  heading,
  paragraph,
  smallText,
  APP_URL,
  ACCENT,
  TEXT_SECONDARY,
  BORDER,
  BG,
  TEXT_PRIMARY,
} from "./base-template";

// ─── Email 1: Hoş Geldin ───

export function welcomeEmail(props: { firstName: string; dashboardUrl: string }) {
  const { firstName, dashboardUrl } = props;
  const content = `
    ${heading("\u{1F389}", `Ho\u015f geldin, ${firstName}!`)}
    ${paragraph("tikla.to'ya kat\u0131ld\u0131\u011f\u0131n i\u00e7in \u00e7ok mutluyuz. Art\u0131k t\u0131klamalar\u0131n\u0131 kaybetmeyen bir bio linkin var.")}
    ${button("Bio Linkimi Kur \u2192", dashboardUrl)}
    ${divider()}
    <p style="font-size:14px;color:${TEXT_PRIMARY};font-weight:600;margin:0 0 16px;">3 ad\u0131mda haz\u0131r ol:</p>
    <p style="font-size:14px;color:${TEXT_SECONDARY};line-height:1.8;margin:0;">
      1\uFE0F\u20E3 Linklerini ekle \u2014 Instagram, Spotify, e-ticaret ve daha fazlas\u0131 destekleniyor.<br/>
      2\uFE0F\u20E3 \u015eablonunu se\u00e7 \u2014 12'den fazla haz\u0131r tema.<br/>
      3\uFE0F\u20E3 Bio'na yap\u0131\u015ft\u0131r \u2014 tikla.to/{username} linkini kopyala.
    </p>
    ${smallText("Bir sorun mu var? destek@tikla.to")}
  `;
  return baseTemplate({ content });
}

// ─── Email 2: Trial Başladı (Abonelik Modeli) ───

export function trialStartedEmail(props: {
  firstName: string;
  trialEndDate: string;
  planName: string;
}) {
  const { firstName, trialEndDate, planName } = props;
  const content = `
    ${heading("\u{1F680}", `${firstName}, ${planName} aboneli\u011fin ba\u015flad\u0131!`)}
    ${paragraph(`\u0130lk 14 g\u00fcn \u00fccretsiz. ${trialEndDate} tarihinden itibaren otomatik faturaland\u0131rma ba\u015flayacak.`)}
    ${paragraph("\u0130stedi\u011fin zaman <a href=\"" + APP_URL + "/dashboard/billing\" style=\"color:" + ACCENT + ";text-decoration:underline;\">faturaland\u0131rma sayfas\u0131ndan</a> iptal edebilirsin.")}
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-top:20px;">
      <tr>
        <td style="padding:4px;width:33%;"><div style="background:${BG};border:1px solid ${BORDER};border-radius:10px;padding:14px;text-align:center;"><p style="font-size:12px;color:${TEXT_SECONDARY};margin:0 0 4px;">Deep link</p><p style="font-size:13px;font-weight:600;color:${TEXT_PRIMARY};margin:0;">Destekli</p></div></td>
        <td style="padding:4px;width:33%;"><div style="background:${BG};border:1px solid ${BORDER};border-radius:10px;padding:14px;text-align:center;"><p style="font-size:12px;color:${TEXT_SECONDARY};margin:0 0 4px;">Analitik</p><p style="font-size:13px;font-weight:600;color:${TEXT_PRIMARY};margin:0;">90 g\u00fcn</p></div></td>
        <td style="padding:4px;width:33%;"><div style="background:${BG};border:1px solid ${BORDER};border-radius:10px;padding:14px;text-align:center;"><p style="font-size:12px;color:${TEXT_SECONDARY};margin:0 0 4px;">QR</p><p style="font-size:13px;font-weight:600;color:${TEXT_PRIMARY};margin:0;">\u00d6zelle\u015ftirme</p></div></td>
      </tr>
    </table>
    ${button("\u00d6zellikleri Ke\u015ffet \u2192", `${APP_URL}/dashboard`)}
  `;
  return baseTemplate({ content });
}

// ─── Email 3: Trial Bitiyor (3 Gün) ───

export function trialEndingSoonEmail(props: {
  firstName: string;
  trialEndDate: string;
  daysRemaining: number;
  totalClicks: number;
  deepLinkClicks: number;
  totalLinks: number;
  upgradeUrl: string;
}) {
  const { firstName, trialEndDate, daysRemaining, totalClicks, deepLinkClicks, totalLinks, upgradeUrl } = props;
  const dayText = daysRemaining === 1 ? "yarın" : `${daysRemaining} gün sonra`;
  const content = `
    ${heading("\u23F3", `Pro denemen ${dayText} sona eriyor.`)}
    ${paragraph("Deneme s\u00fcren bittikten sonra aboneli\u011fin otomatik olarak devam edecek ve kart\u0131ndan \u00fccret \u00e7ekilecek.")}
    ${paragraph("\u0130ptal etmek istersen deneme bitmeden <a href=\"" + upgradeUrl + "\" style=\"color:" + ACCENT + ";text-decoration:underline;\">faturaland\u0131rma sayfas\u0131ndan</a> yapabilirsin.")}
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
      <tr>
        ${statBox("Toplam T\u0131klama", totalClicks.toLocaleString("tr-TR"))}
        ${statBox("Deep Link A\u00e7\u0131l\u0131\u015f\u0131", deepLinkClicks.toLocaleString("tr-TR"))}
      </tr>
      <tr>
        ${statBox("Aktif Link", totalLinks.toLocaleString("tr-TR"))}
        <td></td>
      </tr>
    </table>
    ${button("Aboneli\u011fini Y\u00f6net \u2192", upgradeUrl)}
    ${smallText("14 g\u00fcnl\u00fck deneme s\u00fcresi i\u00e7inde iptal edersen hi\u00e7bir \u00fccret al\u0131nmaz.")}
  `;
  return baseTemplate({ content });
}

// ─── Email 4: Trial Bitti ───

export function trialExpiredEmail(props: { firstName: string; upgradeUrl: string }) {
  const { firstName, upgradeUrl } = props;
  const content = `
    ${heading("\u{1F614}", `\u00dccretsiz plana d\u00f6nd\u00fcn.`)}
    ${paragraph("90 g\u00fcnl\u00fck analitik, zamanl\u0131 linkler ve di\u011fer Pro \u00f6zellikleri \u015fu an kullan\u0131lam\u0131yor.")}
    ${paragraph("Ama t\u00fcm veriler h\u00e2l\u00e2 orada. Yeniden Pro'ya ge\u00e7ersen her \u015fey kald\u0131\u011f\u0131 yerden devam eder.")}
    ${button("Yeniden Pro'ya Ge\u00e7 \u2192", upgradeUrl)}
    ${divider()}
    <p style="font-size:13px;color:${TEXT_SECONDARY};line-height:1.6;margin:0;">
      \u00dccretsiz planda ne var:<br/>
      \u2713 S\u0131n\u0131rs\u0131z link &nbsp;\u2713 1 sayfa &nbsp;\u2713 3 tema &nbsp;\u2713 7 g\u00fcnl\u00fck analitik
    </p>
  `;
  return baseTemplate({ content });
}

// ─── Email 5: Trial Bitti Hatırlatma (+3 Gün) ───

export function trialExpiredReminderEmail(props: { firstName: string; upgradeUrl: string }) {
  const { firstName, upgradeUrl } = props;
  const content = `
    ${paragraph("Denemen bitti ama takip\u00e7ilerin t\u0131klamaya devam ediyor.")}
    ${paragraph("Deep link aktif olmadan bu t\u0131klamalar\u0131n ka\u00e7\u0131 uygulamada a\u00e7\u0131l\u0131yor, bilemiyoruz.")}
    ${button("Pro'ya Ge\u00e7 \u2014 \u20BA79/ay", upgradeUrl)}
    ${smallText("Bu son hat\u0131rlatmam\u0131z.")}
  `;
  return baseTemplate({ content });
}

// ─── Email 5b: Trial Bitti — Abonelik Devam Ediyor ───

export function trialEndedSubscriptionContinuesEmail(props: {
  firstName: string;
  planName: string;
  amount: string;
  cycle: string;
  billingUrl: string;
}) {
  const { firstName, planName, amount, cycle, billingUrl } = props;
  const cycleLabel = cycle === "yearly" ? "y\u0131l" : "ay";
  const content = `
    ${heading("\u2705", `Deneme s\u00fcren bitti \u2014 ${planName} aboneli\u011fin ba\u015flad\u0131!`)}
    ${paragraph(`14 g\u00fcnl\u00fck \u00fccretsiz denemen sona erdi. Bundan sonra kart\u0131ndan otomatik olarak \u20BA${amount}/${cycleLabel} \u00e7ekilecek.`)}
    ${paragraph(`${planName} \u00f6zelliklerini kullanmaya devam edebilirsin.`)}
    ${button("Aboneli\u011fini Y\u00f6net \u2192", billingUrl)}
    ${smallText("\u0130ptal etmek istersen faturaland\u0131rma sayfas\u0131ndan yapabilirsin.")}
  `;
  return baseTemplate({ content });
}

// ─── Email 6: Ödeme Başarılı ───

export function paymentSuccessEmail(props: {
  firstName: string;
  planName: string;
  amount: string;
  nextBillingDate: string;
  dashboardUrl: string;
}) {
  const { firstName, planName, amount, nextBillingDate, dashboardUrl } = props;
  const content = `
    ${heading("\u2705", `Te\u015fekkürler, ${firstName}!`)}
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin-bottom:20px;">
      <tr><td style="padding:8px 0;font-size:14px;color:${TEXT_SECONDARY};">Plan</td><td style="padding:8px 0;font-size:14px;color:${TEXT_PRIMARY};text-align:right;font-weight:600;">${planName}</td></tr>
      <tr><td colspan="2" style="border-bottom:1px solid ${BORDER};"></td></tr>
      <tr><td style="padding:8px 0;font-size:14px;color:${TEXT_SECONDARY};">Tutar</td><td style="padding:8px 0;font-size:14px;color:${TEXT_PRIMARY};text-align:right;font-weight:600;">\u20BA${amount}</td></tr>
      <tr><td colspan="2" style="border-bottom:1px solid ${BORDER};"></td></tr>
      <tr><td style="padding:8px 0;font-size:14px;color:${TEXT_SECONDARY};">Sonraki \u00f6deme</td><td style="padding:8px 0;font-size:14px;color:${TEXT_PRIMARY};text-align:right;font-weight:600;">${nextBillingDate}</td></tr>
    </table>
    ${button("Dashboard'a Git \u2192", dashboardUrl)}
    ${smallText("Fatura i\u00e7in: tikla.to/dashboard/billing")}
  `;
  return baseTemplate({ content });
}

// ─── Email 7: Plan Yükseltildi ───

export function planUpgradedEmail(props: {
  firstName: string;
  oldPlan: string;
  newPlan: string;
  newFeatures: string[];
  dashboardUrl: string;
}) {
  const { firstName, oldPlan, newPlan, newFeatures, dashboardUrl } = props;
  const featureList = newFeatures.map((f) => `<li style="font-size:14px;color:${TEXT_SECONDARY};padding:4px 0;">\u2713 ${f}</li>`).join("");
  const content = `
    ${heading("\u{1F680}", `${oldPlan} \u2192 ${newPlan}`)}
    ${paragraph(`Tebrikler ${firstName}, art\u0131k ${newPlan} kullan\u0131yorsun!`)}
    <ul style="list-style:none;padding:0;margin:0 0 20px;">${featureList}</ul>
    ${button("Yeni \u00d6zellikleri Ke\u015ffet \u2192", dashboardUrl)}
  `;
  return baseTemplate({ content });
}

// ─── Email: Plan Hoş Geldin ───

export function planWelcomeEmail(props: {
  firstName: string;
  planName: string;
  dashboardUrl: string;
}) {
  const { firstName, planName, dashboardUrl } = props;
  const features = planName === "İşletme"
    ? ["Sınırsız sayfa", "Ajans paneli", "Öncelikli destek", "API erişimi", "Özel CSS"]
    : ["Deep link desteği", "90 günlük analitik", "QR özelleştirme", "3 sayfa"];
  const featureList = features.map((f) => `<li style="font-size:14px;color:${TEXT_SECONDARY};padding:4px 0;">✓ ${f}</li>`).join("");
  const content = `
    ${heading("🎉", `Tıkla ${planName} planına hoş geldin, ${firstName}!`)}
    ${paragraph(`${planName} planına geçtiğin için teşekkürler. Artık tüm ${planName} özelliklerini kullanabilirsin.`)}
    <ul style="list-style:none;padding:0;margin:0 0 20px;">${featureList}</ul>
    ${button("Dashboard'a Git →", dashboardUrl)}
  `;
  return baseTemplate({ content });
}

// ─── Email 8: Abonelik İptal ───

export function subscriptionCancelledEmail(props: {
  firstName: string;
  periodEndDate: string;
  feedbackUrl: string;
  reactivateUrl: string;
}) {
  const { firstName, periodEndDate, feedbackUrl, reactivateUrl } = props;
  const content = `
    ${paragraph(`\u00dcz\u00fcld\u00fck, ${firstName}.`)}
    ${paragraph(`${periodEndDate} tarihine kadar Pro \u00f6zelliklerine eri\u015fmeye devam edeceksin.`)}
    ${paragraph("Sonras\u0131nda \u00fccretsiz plana d\u00f6neceksin. Verilerini kaybetmeyeceksin.")}
    ${divider()}
    <p style="font-size:14px;color:${TEXT_SECONDARY};margin:0 0 16px;">
      Neden iptal etti\u011fini merak ediyoruz. <a href="${feedbackUrl}" style="color:${ACCENT};text-decoration:underline;">Geri bildirim ver \u2192</a>
    </p>
    ${button("Aboneli\u011fi Yeniden Aktif Et", reactivateUrl)}
  `;
  return baseTemplate({ content });
}

// ─── Email 9: Ödeme Başarısız ───

export function paymentFailedEmail(props: {
  firstName: string;
  amount: string;
  failDate: string;
  updateUrl: string;
}) {
  const { firstName, amount, failDate, updateUrl } = props;
  const content = `
    ${heading("\u26A0\uFE0F", "\u00d6deme al\u0131namad\u0131")}
    ${paragraph(`${failDate} tarihinde \u20BA${amount} tutar\u0131ndaki \u00f6deme ba\u015far\u0131s\u0131z oldu.`)}
    ${paragraph("\u00d6deme bilgilerini g\u00fcncellemek i\u00e7in 7 g\u00fcn\u00fcn var.")}
    ${paragraph("Bu s\u00fcrede Pro \u00f6zelliklerine eri\u015fimin devam eder.")}
    ${button("\u00d6deme Bilgilerini G\u00fcncelle \u2192", updateUrl)}
    ${smallText("Sorun devam ederse: destek@tikla.to")}
  `;
  return baseTemplate({ content });
}

// ─── Email 10: Ödeme Son Uyarı (+5 Gün) ───

export function paymentFinalWarningEmail(props: {
  firstName: string;
  updateUrl: string;
}) {
  const { firstName, updateUrl } = props;
  const content = `
    ${heading("\u{1F6A8}", "\u00d6deme bilgilerini g\u00fcncelleme i\u00e7in 48 saatin kald\u0131.")}
    ${paragraph("\u0130\u015flem yapmazsan Pro \u00f6zelliklerin ask\u0131ya al\u0131nacak.")}
    ${button("Hemen G\u00fcncelle \u2192", updateUrl, "#dc2626")}
    ${smallText("Sorun ya\u015f\u0131yorsan 5 dakika i\u00e7inde cevap veriyoruz: destek@tikla.to")}
  `;
  return baseTemplate({ content });
}

// ─── Email 11: Haftalık Digest ───

export function weeklyDigestEmail(props: {
  firstName: string;
  weeklyClicks: number;
  deepLinkClicks: number;
  topLinks: { name: string; clicks: number }[];
  instagramPct: number;
  tiktokPct: number;
  otherPct: number;
  dashboardUrl: string;
  unsubscribeUrl: string;
}) {
  const {
    firstName,
    weeklyClicks,
    deepLinkClicks,
    topLinks,
    instagramPct,
    tiktokPct,
    otherPct,
    dashboardUrl,
    unsubscribeUrl,
  } = props;

  const topLinksHtml = topLinks
    .map(
      (l, i) =>
        `<tr><td style="padding:6px 0;font-size:14px;color:${TEXT_SECONDARY};">${i + 1}. ${l.name}</td><td style="padding:6px 0;font-size:14px;color:${TEXT_PRIMARY};text-align:right;font-weight:600;">${l.clicks.toLocaleString("tr-TR")}</td></tr>`,
    )
    .join("");

  const content = `
    ${paragraph(`Bu haftan\u0131n \u00f6zeti, ${firstName} \u{1F44B}`)}
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">
      <tr>
        ${statBox("Toplam T\u0131klama", weeklyClicks.toLocaleString("tr-TR"))}
        ${statBox("Uygulama A\u00e7\u0131l\u0131\u015f\u0131", deepLinkClicks.toLocaleString("tr-TR"))}
      </tr>
    </table>
    ${topLinks.length > 0 ? `
    ${divider()}
    <p style="font-size:13px;font-weight:600;color:${TEXT_SECONDARY};margin:0 0 12px;text-transform:uppercase;letter-spacing:0.5px;">En \u00e7ok t\u0131klanan</p>
    <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%">${topLinksHtml}</table>
    ` : ""}
    ${divider()}
    <p style="font-size:13px;color:${TEXT_SECONDARY};margin:0;">
      Kaynak: Instagram %${instagramPct} / TikTok %${tiktokPct} / Di\u011fer %${otherPct}
    </p>
    ${button("T\u00fcm \u0130statistiklere Bak \u2192", dashboardUrl)}
  `;
  return baseTemplate({ content, unsubscribeUrl });
}

// ─── Email 12: Referral Başarısı ───

export function referralSuccessEmail(props: {
  firstName: string;
  referredName: string;
  totalReferrals: number;
  referralCode: string;
}) {
  const { firstName, referredName, totalReferrals, referralCode } = props;
  const content = `
    ${heading("\u{1F389}", `Tebrikler, ${firstName}!`)}
    ${paragraph(`${referredName} az \u00f6nce senin davet linkinle tikla.to'ya kat\u0131ld\u0131.`)}
    ${paragraph(`Toplam davet etti\u011fin ki\u015fi: <strong>${totalReferrals}</strong>`)}
    ${divider()}
    ${paragraph("Daha fazla ki\u015fiyi davet et:")}
    <p style="font-size:15px;color:${ACCENT};font-weight:600;margin:0 0 16px;text-align:center;">tikla.to/ref/${referralCode}</p>
    ${button("Davet Linkini Payła\u015f \u2192", `${APP_URL}/ref/${referralCode}`)}
  `;
  return baseTemplate({ content });
}

// ─── Email 13: İlk Tıklama ───

export function firstClickEmail(props: {
  firstName: string;
  profileUrl: string;
  statsUrl: string;
}) {
  const { firstName, statsUrl } = props;
  const content = `
    ${heading("\u{1F3AF}", "Biri bio linkine t\u0131klad\u0131!")}
    ${paragraph(`${firstName}, az \u00f6nce ilk ziyaret\u00e7in geldi.`)}
    ${button("\u0130statistiklere Bak \u2192", statsUrl)}
    ${divider()}
    ${smallText("\u0130pucu: Profilini Instagram ve TikTok bio'lar\u0131nda payla\u015farak daha fazla ziyaret\u00e7i \u00e7ekebilirsin.")}
  `;
  return baseTemplate({ content });
}

// ─── Email 14: 100. Tıklama ───

export function hundredClicksEmail(props: {
  firstName: string;
  totalClicks: number;
  topLinkName: string;
  topLinkClicks: number;
  statsUrl: string;
}) {
  const { firstName, totalClicks, topLinkName, topLinkClicks, statsUrl } = props;
  const content = `
    ${heading("\u{1F680}", "100 t\u0131klama!")}
    ${paragraph(`Profil sayfan <strong>${totalClicks.toLocaleString("tr-TR")}</strong> t\u0131klamaya ula\u015ft\u0131.`)}
    ${paragraph(`En \u00e7ok t\u0131klanan link: <strong>${topLinkName}</strong> \u2014 ${topLinkClicks.toLocaleString("tr-TR")} t\u0131klama`)}
    ${button("T\u00fcm \u0130statistiklere Bak \u2192", statsUrl)}
  `;
  return baseTemplate({ content });
}

// ─── Email 15: Ajans Daveti (Mevcut Üye) ───

export function agencyInviteEmail(props: {
  firstName: string;
  agencyName: string;
  inviterName: string;
  role: string;
  dashboardUrl: string;
}) {
  const { firstName, agencyName, inviterName, role, dashboardUrl } = props;
  const roleLabel = role === "admin" ? "Yönetici" : "Üye";
  const content = `
    ${heading("\u{1F465}", `${agencyName} ajansına davet edildin!`)}
    ${paragraph(`<strong>${inviterName}</strong>, seni <strong>${agencyName}</strong> ajansına <strong>${roleLabel}</strong> olarak davet etti.`)}
    ${paragraph("Daveti kabul etmek veya reddetmek için paneline git.")}
    ${button("Daveti Görüntüle \u2192", dashboardUrl)}
    ${smallText("Bu davet 7 gün içinde geçerliliğini yitirecektir.")}
  `;
  return baseTemplate({ content });
}

// ─── Email 16: Ajans Daveti (Yeni Kullanıcı — Siteye Üye Değil) ───

export function agencyInviteNewUserEmail(props: {
  agencyName: string;
  inviterName: string;
  role: string;
  signUpUrl: string;
}) {
  const { agencyName, inviterName, role, signUpUrl } = props;
  const roleLabel = role === "admin" ? "Yönetici" : "Üye";
  const content = `
    ${heading("\u{1F389}", `${inviterName} seni Tıkla'ya davet etti!`)}
    ${paragraph(`<strong>${inviterName}</strong>, seni <strong>${agencyName}</strong> ajansına <strong>${roleLabel}</strong> olarak ekledi.`)}
    ${paragraph("Tıkla, Türkiye'nin deep link destekli bio link aracı. Hemen ücretsiz üyeliğini oluştur ve davetini kabul et.")}
    ${button("Üyelik Oluştur \u2192", signUpUrl)}
    ${divider()}
    ${smallText("Üyeliğini oluşturduktan sonra ajans davetini panelinde görebileceksin. Bu davet 7 gün içinde geçerliliğini yitirecektir.")}
  `;
  return baseTemplate({ content });
}
