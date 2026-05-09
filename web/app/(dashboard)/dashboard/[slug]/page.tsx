import { redirect, notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { links, profiles, pages, pageLinks, type Link as LinkType } from "@/lib/db/schema";
import { eq, asc, and } from "drizzle-orm";
import { EditProfileClient } from "../edit-profile-client";

import { WelcomeBanner } from "@/components/dashboard/welcome-banner";
import { ProfileCompletion } from "@/components/dashboard/profile-completion";
import { getEffectivePlan } from "@/lib/plan-limits";

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function PageEditorBySlug({ params }: Props) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const { slug } = await params;

  // Find the page by slug owned by this user
  const [page] = await db
    .select()
    .from(pages)
    .where(and(eq(pages.slug, slug), eq(pages.userId, user.id)));

  if (!page) {
    notFound();
  }

  let userLinks: LinkType[] = [];
  let activeLinks: LinkType[] = [];
  let profile = null;

  try {
    const [userProfile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.userId, user.id));
    profile = userProfile ?? null;
  } catch {
    // Profile fetch failed — use defaults
  }

  try {
    // ALL pages (including main) use pageLinks for isolation.
    const pageLinkRows = await db
      .select({ linkId: pageLinks.linkId, position: pageLinks.position })
      .from(pageLinks)
      .where(eq(pageLinks.pageId, page.id))
      .orderBy(asc(pageLinks.position));

    const assignedIds = new Set(pageLinkRows.map((pl) => pl.linkId));
    const assignedMap = new Map(pageLinkRows.map((pl) => [pl.linkId, pl.position]));

    // Fetch the actual link data for assigned links
    if (assignedIds.size > 0) {
      const allUserLinks = await db
        .select()
        .from(links)
        .where(eq(links.userId, user.id));

      userLinks = allUserLinks
        .filter((l) => assignedIds.has(l.id))
        .sort((a, b) => (assignedMap.get(a.id) ?? 0) - (assignedMap.get(b.id) ?? 0));
    }

  } catch {
    // Link fetch failed — page renders empty
  }

  activeLinks = userLinks.filter((link) => {
    if (!link.isActive) return false;
    const now = new Date();
    if (link.scheduledStart && new Date(link.scheduledStart) > now) return false;
    if (link.scheduledEnd && new Date(link.scheduledEnd) < now) return false;
    return true;
  });

  // For main pages, fall back to user-level data for backwards compatibility.
  // For secondary pages, each page is fully independent — no fallback.
  const userProps = {
    id: user.id,
    username: user.username,
    displayName: page.isMain
      ? (page.displayName ?? user.displayName)
      : (page.displayName ?? page.title),
    bio: page.isMain ? (page.bio ?? user.bio) : page.bio,
    avatarUrl: page.isMain ? (page.avatarUrl ?? user.avatarUrl) : page.avatarUrl,
    plan: getEffectivePlan(user.plan, user.trialEndsAt),
    dismissedHints: (user.dismissedHints ?? {}) as Record<string, boolean>,
  };

  const pageAvatarUrl = page.isMain ? (page.avatarUrl ?? user.avatarUrl) : page.avatarUrl;
  const pageBio = page.isMain ? (page.bio ?? user.bio) : page.bio;

  const pageSocialIcons = page.socialIcons as { platform: string; url: string }[] | null;
  // Main page: fall back to profile-level social icons
  // Secondary pages: use only page-level social icons (no fallback)
  const socialIcons = page.isMain
    ? ((pageSocialIcons && pageSocialIcons.length > 0 ? pageSocialIcons : (profile?.socialIcons as { platform: string; url: string }[] | null)) ?? [])
    : (pageSocialIcons ?? []);

  // If the page has its own themeId, it has been explicitly customized —
  // use page values directly (with defaults), never fall back to profile design.
  const hasPageDesign = page.themeId != null;

  // Helper: for main pages fall back to profile value, for secondary pages use page defaults
  const pv = <T,>(pageVal: T | null | undefined, profileVal: T | null | undefined, defaultVal: T): T =>
    hasPageDesign
      ? (pageVal ?? defaultVal)
      : page.isMain ? (pageVal ?? profileVal ?? defaultVal) : (pageVal ?? defaultVal);

  // Create an effective profile that uses page-level values for all appearance settings.
  // Secondary pages never inherit from the global profile — they are fully independent.
  const effectiveProfile = profile ? {
    ...profile,
    themeId: pv(page.themeId, profile.themeId, "default"),
    backgroundColor: pv(page.backgroundColor, profile.backgroundColor, "#ffffff"),
    backgroundGradient: pv(page.backgroundGradient, profile.backgroundGradient, null as string | null),
    buttonStyle: pv(page.buttonStyle, profile.buttonStyle, "rounded"),
    buttonColor: pv(page.buttonColor, profile.buttonColor, "#6c47ff"),
    buttonTextColor: pv(page.buttonTextColor, profile.buttonTextColor, "#ffffff"),
    textColor: pv(page.textColor, profile.textColor, "#111827"),
    fontFamily: pv(page.fontFamily, profile.fontFamily, "Sora"),
    wallpaperStyle: pv(page.wallpaperStyle, profile.wallpaperStyle, "fill"),
    gradientStartColor: pv(page.gradientStartColor, profile.gradientStartColor, null as string | null),
    gradientEndColor: pv(page.gradientEndColor, profile.gradientEndColor, null as string | null),
    gradientDirection: pv(page.gradientDirection, profile.gradientDirection, "to bottom"),
    headerLayout: pv(page.headerLayout, profile.headerLayout, "classic"),
    titleSize: pv(page.titleSize, profile.titleSize, "small"),
    buttonShape: pv(page.buttonShape, profile.buttonShape, "rounded"),
    backgroundImage: pv(page.backgroundImage, profile.backgroundImage, null as string | null),
    profileVideoUrl: pv(page.profileVideoUrl, profile.profileVideoUrl, null as string | null),
    socialIcons: page.isMain
      ? ((pageSocialIcons && pageSocialIcons.length > 0) ? pageSocialIcons : profile.socialIcons)
      : (pageSocialIcons ?? []),
    titleColor: pv(page.titleColor, profile.titleColor, "#ffffff"),
    showBranding: pv(page.showBranding, profile.showBranding, true),
    customCss: pv(page.customCss, profile.customCss, null as string | null),
    sectionOrder: pv(
      page.sectionOrder as string[] | null,
      profile.sectionOrder as string[] | null,
      ["deeplink", "bio", "email-contact", "featured-links"],
    ),
    bioEnabled: pv(page.bioEnabled, profile.bioEnabled, true),
    emailContactEnabled: pv(page.emailContactEnabled, profile.emailContactEnabled, false),
    deeplinkBannerEnabled: pv(page.deeplinkBannerEnabled, profile.deeplinkBannerEnabled, false),
    seoTitle: pv(page.seoTitle, profile.seoTitle, null as string | null),
    seoDescription: pv(page.seoDescription, profile.seoDescription, null as string | null),
    ogImage: pv(page.ogImage, profile.ogImage, null as string | null),
  } : profile;
  const completionSteps = [
    { label: "Profil fotoğrafı yükle", done: !!pageAvatarUrl, href: `/dashboard/${slug}` },
    { label: "Bio ekle", done: !!(pageBio && pageBio.trim()), href: `/dashboard/${slug}` },
    { label: "İlk bağlantını ekle", done: userLinks.length > 0, href: `/dashboard/${slug}` },
    { label: "Sosyal ikon ekle", done: socialIcons.length > 0, href: `/dashboard/${slug}` },
    { label: "Görünümü özelleştir", done: !!(effectiveProfile && effectiveProfile.themeId && effectiveProfile.themeId !== "default"), href: `/dashboard/${slug}` },
  ];

  return (
    <>
      <ProfileCompletion steps={completionSteps} />
      <EditProfileClient
        key={page.id}
        user={userProps}
        profile={effectiveProfile}
        links={activeLinks}
        allLinks={userLinks}
        pageId={page.id}
        pageSlug={slug}
        pageTitle={page.title}
      />
    </>
  );
}
