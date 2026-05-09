import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { contactMessages, links, pageLinks, pages } from "@/lib/db/schema";
import { eq, desc } from "drizzle-orm";
import { MessagesClient } from "./messages-client";
import { MessagesUpgradeGate } from "./messages-upgrade-gate";
import { getEffectivePlan, type PlanType } from "@/lib/plan-limits";

export default async function MessagesPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/sign-in");

  const userPlan = getEffectivePlan((user.plan as PlanType) ?? "free", user.trialEndsAt);
  if (userPlan === "free") {
    return <MessagesUpgradeGate />;
  }

  const messages = await db
    .select({
      id: contactMessages.id,
      name: contactMessages.name,
      email: contactMessages.email,
      message: contactMessages.message,
      isRead: contactMessages.isRead,
      createdAt: contactMessages.createdAt,
      linkTitle: links.title,
      linkId: contactMessages.linkId,
    })
    .from(contactMessages)
    .leftJoin(links, eq(contactMessages.linkId, links.id))
    .where(eq(contactMessages.userId, user.id))
    .orderBy(desc(contactMessages.createdAt));

  // Resolve which page each message's link belongs to
  const linkIds = [...new Set(messages.map((m) => m.linkId).filter(Boolean))];
  const pageLinkRows = linkIds.length > 0
    ? await db
        .select({ linkId: pageLinks.linkId, pageTitle: pages.title, pageSlug: pages.slug })
        .from(pageLinks)
        .innerJoin(pages, eq(pageLinks.pageId, pages.id))
        .where(eq(pages.userId, user.id))
    : [];

  const linkToPage = new Map<string, { title: string; slug: string }>();
  for (const row of pageLinkRows) {
    if (!linkToPage.has(row.linkId)) {
      linkToPage.set(row.linkId, { title: row.pageTitle, slug: row.pageSlug });
    }
  }

  const serialized = messages.map((m) => {
    const page = m.linkId ? linkToPage.get(m.linkId) : null;
    return {
      ...m,
      createdAt: m.createdAt.toISOString(),
      pageTitle: page?.title ?? null,
      pageSlug: page?.slug ?? null,
    };
  });

  return <MessagesClient messages={serialized} />;
}
