import { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { users, profiles, links, pages, pageLinks } from "@/lib/db/schema";
import { eq, asc, and } from "drizzle-orm";
import { ProfilePage } from "@/components/profile/profile-page";
import { trackProfilePageView } from "@/lib/analytics/track-page-view";
import { ProfilePageSchema } from "@/components/structured-data";
import { getGoogleFontUrl } from "@/lib/fonts";

export const revalidate = 10;

interface Props {
  params: Promise<{ username: string }>;
}

/**
 * Build an effective profile from page-level design + profile-level extras.
 *
 * For the MAIN page (isMain=true), fall back to profile-level values for
 * backwards compatibility (pages that existed before multi-page support).
 *
 * For SECONDARY pages (isMain=false), each page is fully independent and
 * never inherits from the global profile — only page-level values or defaults.
 */
function buildEffectiveProfile(
  page: typeof pages.$inferSelect,
  profile: typeof profiles.$inferSelect | null,
) {
  if (!profile) return null;

  const isMain = page.isMain;

  // If the page has its own themeId, it has been explicitly customized —
  // use page values directly (with defaults), never fall back to profile design.
  // This prevents stale profile-level values (e.g. backgroundGradient from a
  // previous theme) from leaking through when the page explicitly set them to null.
  const hasPageDesign = page.themeId != null;

  // Helper: for main pages fall back to profile, for secondary use page value or default
  const pv = <T,>(pageVal: T | null | undefined, profileVal: T | null | undefined, defaultVal: T): T =>
    hasPageDesign
      ? (pageVal ?? defaultVal)
      : isMain ? (pageVal ?? profileVal ?? defaultVal) : (pageVal ?? defaultVal);

  const pageSocialIcons = page.socialIcons as { platform: string; url: string }[] | null;

  return {
    ...profile,
    themeId: pv(page.themeId, profile.themeId, "default"),
    backgroundColor: pv(page.backgroundColor, profile.backgroundColor, "#ffffff"),
    backgroundGradient: pv(page.backgroundGradient, profile.backgroundGradient, null as string | null),
    backgroundImage: pv(page.backgroundImage, profile.backgroundImage, null as string | null),
    buttonStyle: pv(page.buttonStyle, profile.buttonStyle, "rounded"),
    buttonShape: pv(page.buttonShape, profile.buttonShape, "rounded"),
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
    profileVideoUrl: pv(page.profileVideoUrl, profile.profileVideoUrl, null as string | null),
    socialIcons: isMain
      ? (pageSocialIcons ?? profile.socialIcons)
      : (pageSocialIcons ?? []),
    titleColor: pv(page.titleColor, profile.titleColor, "#ffffff"),
    showBranding: page.showBranding ?? profile.showBranding ?? true,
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
  } as typeof profile;
}

function filterActiveLinks(allLinks: (typeof links.$inferSelect)[]) {
  return allLinks.filter((link) => {
    if (!link.isActive) return false;
    const now = new Date();
    if (link.scheduledStart && new Date(link.scheduledStart) > now) return false;
    if (link.scheduledEnd && new Date(link.scheduledEnd) < now) return false;
    return true;
  });
}

async function getProfileData(username: string) {
  // First try: look up as username → render their main page
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.username, username));

  if (user) {
    // Run profile and main page queries in parallel
    const [profileResult, mainPageResult] = await Promise.all([
      db.select().from(profiles).where(eq(profiles.userId, user.id)),
      db.select().from(pages).where(and(eq(pages.userId, user.id), eq(pages.isMain, true))),
    ]);
    const [profile] = profileResult;
    const [mainPage] = mainPageResult;

    // Main page also uses pageLinks for isolation (same as secondary pages)
    let userLinks: (typeof links.$inferSelect)[] = [];
    if (mainPage) {
      const pageLinkRows = await db
        .select({ link: links })
        .from(pageLinks)
        .innerJoin(links, eq(pageLinks.linkId, links.id))
        .where(eq(pageLinks.pageId, mainPage.id))
        .orderBy(asc(pageLinks.position));

      userLinks = pageLinkRows.map((row) => row.link);
    } else {
      // No main page exists — fallback to all user links
      userLinks = await db
        .select()
        .from(links)
        .where(eq(links.userId, user.id))
        .orderBy(asc(links.position));
    }

    const activeLinks = filterActiveLinks(userLinks);

    // Use page-level user data (displayName, bio, avatar)
    const effectiveUser = mainPage ? {
      ...user,
      displayName: mainPage.displayName ?? user.displayName,
      bio: mainPage.bio ?? user.bio,
      avatarUrl: mainPage.avatarUrl ?? user.avatarUrl,
    } : user;

    // Build profile from page design + profile extras
    const effectiveProfile = mainPage
      ? buildEffectiveProfile(mainPage, profile)
      : profile;

    return { user: effectiveUser, profile: effectiveProfile ?? null, links: activeLinks, customPage: null };
  }

  // Second try: look up as custom page slug
  const [page] = await db
    .select()
    .from(pages)
    .where(and(eq(pages.slug, username), eq(pages.isActive, true)));

  if (page) {
    // Run owner, profile, and links queries in parallel
    const [ownerResult, profileResult, pageLinkRows] = await Promise.all([
      db.select().from(users).where(eq(users.id, page.userId)),
      db.select().from(profiles).where(eq(profiles.userId, page.userId)),
      db.select({ link: links })
        .from(pageLinks)
        .innerJoin(links, eq(pageLinks.linkId, links.id))
        .where(eq(pageLinks.pageId, page.id))
        .orderBy(asc(pageLinks.position)),
    ]);
    const [pageOwner] = ownerResult;

    if (!pageOwner) return null;

    const [profile] = profileResult;

    const activeLinks = filterActiveLinks(pageLinkRows.map((row) => row.link));

    // Main pages found via slug (when slug differs from username after URL update)
    // should still fall back to user-level data, just like the username path.
    // Secondary pages are fully independent — don't inherit user-level data.
    const effectiveUser = page.isMain
      ? {
          ...pageOwner,
          displayName: page.displayName ?? pageOwner.displayName,
          bio: page.bio ?? pageOwner.bio,
          avatarUrl: page.avatarUrl ?? pageOwner.avatarUrl,
        }
      : {
          ...pageOwner,
          displayName: page.displayName ?? page.title,
          bio: page.bio ?? null,
          avatarUrl: page.avatarUrl ?? null,
        };

    // Build profile from page design + profile extras
    const effectiveProfile = buildEffectiveProfile(page, profile);

    return { user: effectiveUser, profile: effectiveProfile ?? null, links: activeLinks, customPage: page };
  }

  return null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const data = await getProfileData(username);

  if (!data) {
    return { title: "Profil Bulunamadı" };
  }

  const { user, profile, customPage } = data;
  const displayName = customPage?.displayName || customPage?.title || user.displayName || `@${user.username}`;
  // Use page-level SEO fields first, then profile-level, then defaults
  const seoTitle = customPage?.seoTitle || profile?.seoTitle || null;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";
  const slug = customPage?.slug || user.username;
  const bio =
    customPage?.seoDescription || customPage?.bio || customPage?.description || profile?.seoDescription || user.bio || null;
  const description = bio
    ? `${bio} — tikla.to/${slug} adresinde tüm linkler`
    : `${displayName} adlı kişinin tüm linkleri tikla.to/${slug} adresinde`;
  const ogImage =
    customPage?.ogImage || profile?.ogImage || `${appUrl}/api/og?username=${user.username}`;

  return {
    title: seoTitle || `${displayName} — tikla.to/${slug}`,
    description,
    alternates: {
      canonical: `${appUrl}/${slug}`,
    },
    openGraph: {
      title: displayName,
      description: bio || `${displayName} adlı kişinin bio linki`,
      images: [{ url: ogImage, width: 1200, height: 630 }],
      type: "profile",
      url: `${appUrl}/${slug}`,
      siteName: "Tıkla",
    },
    twitter: {
      card: "summary",
      title: displayName,
      description: bio || `${displayName} adlı kişinin bio linki`,
      images: [ogImage],
    },
    robots: {
      index: true,
      follow: false,
    },
  };
}

export default async function UserProfilePage({ params }: Props) {
  const { username } = await params;
  const data = await getProfileData(username);

  if (!data) {
    notFound();
  }

  // Track profile page view in Tinybird (fire-and-forget)
  trackProfilePageView(username, data.user.id);

  // Load only the font this profile actually uses (instead of all 13).
  // Root layout already loads Sora + Bricolage Grotesque, so skip if matching.
  const fontFamily = data.profile?.fontFamily || "Sora";
  const rootFonts = ["Sora", "Bricolage Grotesque"];
  const needsExtraFont = !rootFonts.includes(fontFamily);
  const fontUrl = needsExtraFont ? getGoogleFontUrl(fontFamily as string) : null;

  return (
    <>
      {needsExtraFont && fontUrl && (
        <>
          <link rel="preconnect" href="https://fonts.googleapis.com" />
          <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
          <link rel="preload" as="style" href={fontUrl} />
          <script
            dangerouslySetInnerHTML={{
              __html: `(function(){var l=document.createElement('link');l.rel='stylesheet';l.href=${JSON.stringify(fontUrl)};document.head.appendChild(l)})()`,
            }}
          />
          <noscript>
            <link rel="stylesheet" href={fontUrl} />
          </noscript>
        </>
      )}
      <ProfilePage
        user={data.user}
        profile={data.profile}
        links={data.links}
      />
      <ProfilePageSchema
        username={username}
        displayName={data.user.displayName || `@${data.user.username}`}
        bio={data.user.bio}
        avatarUrl={data.user.avatarUrl}
        links={data.links.map((l) => ({ title: l.title, url: l.url }))}
      />
    </>
  );
}
