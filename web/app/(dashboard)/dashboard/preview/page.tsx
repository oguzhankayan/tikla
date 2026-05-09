import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { links, profiles, pages, pageLinks, type Link as LinkType } from "@/lib/db/schema";
import { eq, asc, and } from "drizzle-orm";
import { MobilePreviewClient } from "./mobile-preview-client";
import { getEffectivePlan } from "@/lib/plan-limits";
import { getGoogleFontUrl } from "@/lib/fonts";

interface Props {
  searchParams: Promise<{ page?: string }>;
}

export default async function PreviewPage({ searchParams }: Props) {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const { page: pageSlug } = await searchParams;

  let userLinks: LinkType[] = [];
  let profile = null;
  let activePage = null;

  try {
    const [userProfile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.userId, user.id));
    profile = userProfile ?? null;

    // Find the requested page, or fall back to main page
    if (pageSlug) {
      const [found] = await db
        .select()
        .from(pages)
        .where(and(eq(pages.slug, pageSlug), eq(pages.userId, user.id)));
      activePage = found ?? null;
    }
    if (!activePage) {
      const [mainPage] = await db
        .select()
        .from(pages)
        .where(and(eq(pages.userId, user.id), eq(pages.isMain, true)));
      activePage = mainPage ?? null;
    }

    if (activePage) {
      // ALL pages (including main) use pageLinks for link isolation
      const pageLinkRows = await db
        .select({ link: links })
        .from(pageLinks)
        .innerJoin(links, eq(pageLinks.linkId, links.id))
        .where(eq(pageLinks.pageId, activePage.id))
        .orderBy(asc(pageLinks.position));
      userLinks = pageLinkRows.map((row) => row.link);
    }
  } catch {
    // Data fetch failed — page renders with defaults
  }

  const activeLinks = userLinks.filter((link) => {
    if (!link.isActive) return false;
    const now = new Date();
    if (link.scheduledStart && new Date(link.scheduledStart) > now) return false;
    if (link.scheduledEnd && new Date(link.scheduledEnd) < now) return false;
    return true;
  });

  // Build effective profile from page design + profile extras.
  // For main pages: fall back to profile values. For secondary pages: use only page values or defaults.
  let effectiveProfile = profile;
  if (activePage && profile) {
    const isMain = activePage.isMain;
    const hasPageDesign = activePage.themeId != null;
    const pv = <T,>(pageVal: T | null | undefined, profileVal: T | null | undefined, defaultVal: T): T =>
      hasPageDesign
        ? (pageVal ?? defaultVal)
        : isMain ? (pageVal ?? profileVal ?? defaultVal) : (pageVal ?? defaultVal);

    const pageSocialIcons = activePage.socialIcons as { platform: string; url: string }[] | null;

    effectiveProfile = {
      ...profile,
      themeId: pv(activePage.themeId, profile.themeId, "default"),
      backgroundColor: pv(activePage.backgroundColor, profile.backgroundColor, "#ffffff"),
      backgroundGradient: pv(activePage.backgroundGradient, profile.backgroundGradient, null as string | null),
      backgroundImage: pv(activePage.backgroundImage, profile.backgroundImage, null as string | null),
      buttonStyle: pv(activePage.buttonStyle, profile.buttonStyle, "rounded"),
      buttonShape: pv(activePage.buttonShape, profile.buttonShape, "rounded"),
      buttonColor: pv(activePage.buttonColor, profile.buttonColor, "#6c47ff"),
      buttonTextColor: pv(activePage.buttonTextColor, profile.buttonTextColor, "#ffffff"),
      textColor: pv(activePage.textColor, profile.textColor, "#111827"),
      fontFamily: pv(activePage.fontFamily, profile.fontFamily, "Sora"),
      wallpaperStyle: pv(activePage.wallpaperStyle, profile.wallpaperStyle, "fill"),
      gradientStartColor: pv(activePage.gradientStartColor, profile.gradientStartColor, null as string | null),
      gradientEndColor: pv(activePage.gradientEndColor, profile.gradientEndColor, null as string | null),
      gradientDirection: pv(activePage.gradientDirection, profile.gradientDirection, "to bottom"),
      headerLayout: pv(activePage.headerLayout, profile.headerLayout, "classic"),
      titleSize: pv(activePage.titleSize, profile.titleSize, "small"),
      profileVideoUrl: pv(activePage.profileVideoUrl, profile.profileVideoUrl, null as string | null),
      socialIcons: isMain
        ? (pageSocialIcons ?? profile.socialIcons)
        : (pageSocialIcons ?? []),
      titleColor: pv(activePage.titleColor, profile.titleColor, "#ffffff"),
      showBranding: pv(activePage.showBranding, profile.showBranding, true),
      customCss: pv(activePage.customCss, profile.customCss, null as string | null),
      sectionOrder: pv(
        activePage.sectionOrder as string[] | null,
        profile.sectionOrder as string[] | null,
        ["deeplink", "bio", "email-contact", "featured-links"],
      ),
      bioEnabled: pv(activePage.bioEnabled, profile.bioEnabled, true),
      emailContactEnabled: pv(activePage.emailContactEnabled, profile.emailContactEnabled, false),
      deeplinkBannerEnabled: pv(activePage.deeplinkBannerEnabled, profile.deeplinkBannerEnabled, false),
    };
  }

  // For main pages, fall back to user-level data. For secondary pages, only page-level data.
  const isMain = activePage?.isMain ?? true;

  const previewFont = (effectiveProfile?.fontFamily as string) || "Sora";

  return (
    <>
    <link rel="stylesheet" href={getGoogleFontUrl(previewFont)} />
    <MobilePreviewClient
      user={{
        username: user.username,
        displayName: isMain
          ? (activePage?.displayName ?? user.displayName)
          : (activePage?.displayName ?? activePage?.title ?? null),
        bio: isMain ? (activePage?.bio ?? user.bio) : (activePage?.bio ?? null),
        avatarUrl: isMain ? (activePage?.avatarUrl ?? user.avatarUrl) : (activePage?.avatarUrl ?? null),
        plan: getEffectivePlan(user.plan, user.trialEndsAt),
      }}
      profile={effectiveProfile}
      links={activeLinks}
    />
    </>
  );
}
