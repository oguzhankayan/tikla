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

function buildEffectiveProfile(
  page: typeof pages.$inferSelect,
  profile: typeof profiles.$inferSelect | null,
) {
  if (!profile) return null;

  const isMain = page.isMain;
  const hasPageDesign = page.themeId != null;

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
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.username, username));

  if (!user) return null;

  const [profileResult, mainPageResult] = await Promise.all([
    db.select().from(profiles).where(eq(profiles.userId, user.id)),
    db.select().from(pages).where(and(eq(pages.userId, user.id), eq(pages.isMain, true))),
  ]);
  const [profile] = profileResult;
  const [mainPage] = mainPageResult;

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
    userLinks = await db
      .select()
      .from(links)
      .where(eq(links.userId, user.id))
      .orderBy(asc(links.position));
  }

  const activeLinks = filterActiveLinks(userLinks);

  const effectiveUser = mainPage ? {
    ...user,
    displayName: mainPage.displayName ?? user.displayName,
    bio: mainPage.bio ?? user.bio,
    avatarUrl: mainPage.avatarUrl ?? user.avatarUrl,
  } : user;

  const effectiveProfile = mainPage
    ? buildEffectiveProfile(mainPage, profile)
    : profile;

  return { user: effectiveUser, profile: effectiveProfile ?? null, links: activeLinks };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  const data = await getProfileData(username);

  if (!data) {
    return { title: "Profile Not Found" };
  }

  const { user } = data;
  const displayName = user.displayName || `@${user.username}`;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://tikla.to";

  return {
    title: `${displayName} - Shop`,
    description: `${displayName} shop`,
    alternates: {
      canonical: `${appUrl}/${user.username}/shop`,
    },
    openGraph: {
      title: `${displayName} - Shop`,
      description: `${displayName} shop`,
      type: "profile",
      url: `${appUrl}/${user.username}/shop`,
    },
  };
}

export default async function UserShopPage({ params }: Props) {
  const { username } = await params;
  const data = await getProfileData(username);

  if (!data) {
    notFound();
  }

  trackProfilePageView(username, data.user.id);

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
        defaultTab="shop"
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
