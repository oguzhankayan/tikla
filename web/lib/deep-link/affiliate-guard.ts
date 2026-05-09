// Bilinen affiliate parametreleri — bunlar kaybolursa komisyon kopuyor

const AFFILIATE_PARAMS: Record<string, string[]> = {
  trendyol: ["boutiqueId", "merchantId", "sav_from", "campaign_id"],
  hepsiburada: ["magaza", "pid", "af_sub1"],
  amazon_tr: ["tag", "linkCode", "camp", "creative", "creativeASIN"],
  n11: ["ref"],
};

// URL'de affiliate parametresi var mı?
export function hasAffiliateParams(
  url: string,
  platform?: string,
): boolean {
  try {
    const parsed = new URL(url);
    const params = platform
      ? AFFILIATE_PARAMS[platform] ?? []
      : Object.values(AFFILIATE_PARAMS).flat();
    return params.some((p) => parsed.searchParams.has(p));
  } catch {
    return false;
  }
}

// Android intent URL'sinde orijinal URL'nin query string'i korunuyor mu?
// Bunu log veya monitoring'e gönder
export function verifyAffiliateParamsPreserved(
  originalUrl: string,
  intentUrl: string,
): boolean {
  try {
    const originalSearch = new URL(originalUrl).search;
    if (!originalSearch) return true; // parametre yoksa sorun yok
    // Intent URL'de orijinal query parametreleri olduğu gibi bulunmalı
    // (intent:// URL'leri encode etmeden geçirir)
    const cleanOriginal = originalUrl.replace(/^https?:\/\//, "");
    return intentUrl.includes(cleanOriginal);
  } catch {
    return false;
  }
}
