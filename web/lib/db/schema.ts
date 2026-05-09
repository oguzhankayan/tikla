import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  pgEnum,
  serial,
  uuid,
  index,
  date,
  varchar,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const planEnum = pgEnum("plan", ["free", "starter", "pro", "business"]);

export const users = pgTable("users", {
  id: uuid("id").defaultRandom().primaryKey(),
  clerkId: text("clerk_id").unique().notNull(),
  email: text("email").unique().notNull(),
  username: text("username").unique().notNull(),
  displayName: text("display_name"),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  plan: planEnum("plan").default("free").notNull(),
  customDomain: text("custom_domain"),
  lemonSqueezyCustomerId: text("lemonsqueezy_customer_id"),
  iyzicoCustomerId: text("iyzico_customer_id"),
  locale: text("locale").default("en"),
  currency: text("currency").default("USD"),
  digestUnsubscribed: boolean("digest_unsubscribed").default(false).notNull(),
  allEmailsUnsubscribed: boolean("all_emails_unsubscribed").default(false).notNull(),
  onboardingCompleted: boolean("onboarding_completed").default(false).notNull(),
  activatedAt: timestamp("activated_at"),
  trialEndsAt: timestamp("trial_ends_at"),
  trialConverted: boolean("trial_converted").default(false).notNull(),
  referredByCode: text("referred_by_code"),
  firstClickEmailSent: boolean("first_click_email_sent").default(false).notNull(),
  hundredClicksEmailSent: boolean("hundred_clicks_email_sent").default(false).notNull(),
  trialExpiredEmailSent: boolean("trial_expired_email_sent").default(false).notNull(),
  trialExpiredReminderSent: boolean("trial_expired_reminder_sent").default(false).notNull(),
  paymentFailedAt: timestamp("payment_failed_at"),
  paymentFailedEmailSent: boolean("payment_failed_email_sent").default(false).notNull(),
  paymentFailedFinalEmailSent: boolean("payment_failed_final_email_sent").default(false).notNull(),
  aiProfileGenerations: integer("ai_profile_generations").default(0).notNull(),
  dismissedHints: jsonb("dismissed_hints").default({}).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const profiles = pgTable("profiles", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .unique()
    .notNull(),
  themeId: text("theme_id").default("default"),
  backgroundColor: text("background_color").default("#ffffff"),
  backgroundGradient: text("background_gradient"),
  backgroundImage: text("background_image"),
  buttonStyle: text("button_style").default("rounded"),
  buttonColor: text("button_color").default("#6c47ff"),
  buttonTextColor: text("button_text_color").default("#ffffff"),
  textColor: text("text_color").default("#111827"),
  titleColor: text("title_color").default("#ffffff"),
  fontFamily: text("font_family").default("Sora"),
  wallpaperStyle: text("wallpaper_style").default("fill"),
  gradientStartColor: text("gradient_start_color"),
  gradientEndColor: text("gradient_end_color"),
  gradientDirection: text("gradient_direction").default("to bottom"),
  headerLayout: text("header_layout").default("classic"),
  titleSize: text("title_size").default("small"),
  buttonShape: text("button_shape").default("rounded"),
  showBranding: boolean("show_branding").default(true),
  socialIcons: jsonb("social_icons")
    .$type<{ platform: string; url: string }[]>()
    .default([]),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  ogImage: text("og_image"),
  customCss: text("custom_css"),
  // Section visibility toggles
  bioEnabled: boolean("bio_enabled").default(true),
  emailContactEnabled: boolean("email_contact_enabled").default(false),
  profileVideoUrl: text("profile_video_url"),
  deeplinkBannerEnabled: boolean("deeplink_banner_enabled").default(false),
  sectionOrder: jsonb("section_order")
    .$type<string[]>()
    .default(["deeplink", "bio", "email-contact", "featured-links"]),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const links = pgTable("links", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  title: text("title").notNull(),
  url: text("url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  position: integer("position").notNull().default(0),
  isActive: boolean("is_active").default(true),
  isPinned: boolean("is_pinned").default(false),
  type: text("type").default("link"),
  deepLinkConfig: jsonb("deep_link_config").$type<{
    appScheme?: string;
    androidIntent?: string;
    androidPackage?: string;
    universalLink?: string;
    iosAppStoreUrl?: string;
    platform?: string;
  }>(),
  scheduledStart: timestamp("scheduled_start"),
  scheduledEnd: timestamp("scheduled_end"),
  clickCount: integer("click_count").default(0),
  metadata: jsonb("metadata").$type<{
    size?: "big" | "medium" | "small" | "button" | "vertical" | "horizontal" | "vertical-overlay" | "landscape" | "grid";
    backgroundColor?: string;
    titleColor?: string;
    useGradient?: boolean;
    alignment?: "left" | "center" | "right";
    fontWeight?: number;
    useProfileColor?: boolean;
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_links_user_id").on(table.userId),
]);

export const clickAggregates = pgTable("click_aggregates", {
  id: serial("id").primaryKey(),
  linkId: uuid("link_id")
    .references(() => links.id, { onDelete: "cascade" })
    .notNull(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  date: timestamp("date").notNull(),
  clicks: integer("clicks").default(0),
  uniqueClicks: integer("unique_clicks").default(0),
  topCountries: jsonb("top_countries").$type<Record<string, number>>(),
  topReferrers: jsonb("top_referrers").$type<Record<string, number>>(),
  deviceBreakdown: jsonb("device_breakdown").$type<{
    mobile: number;
    desktop: number;
    tablet: number;
  }>(),
}, (table) => [
  index("idx_click_aggregates_user_date").on(table.userId, table.date),
]);

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .unique()
    .notNull(),
  planId: text("plan_id").notNull(),
  provider: text("provider").notNull(),
  externalId: text("external_id").notNull(),
  status: text("status").notNull(),
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  cancelAtPeriodEnd: boolean("cancel_at_period_end").default(false),
  // iyzico subscription reference codes
  iyzicoSubscriptionRef: text("iyzico_subscription_ref"),
  iyzicoCustomerRef: text("iyzico_customer_ref"),
  iyzicoPlanRef: text("iyzico_plan_ref"),
  // Apple IAP reference codes
  appleOriginalTransactionId: text("apple_original_transaction_id"),
  appleProductId: text("apple_product_id"),
  appleEnvironment: text("apple_environment"),
  cycle: text("cycle").default("monthly"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const digitalProducts = pgTable("digital_products", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  title: text("title").notNull(),
  description: text("description"),
  type: text("type").notNull().default("downloadable"), // "downloadable" | "pay_to_unlock"
  price: integer("price").default(0), // in cents
  currency: text("currency").default("USD"),
  fileUrl: text("file_url"),
  previewUrl: text("preview_url"),
  thumbnailUrl: text("thumbnail_url"),
  isActive: boolean("is_active").default(true),
  position: integer("position").notNull().default(0),
  salesCount: integer("sales_count").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_digital_products_user_id").on(table.userId),
]);

export const emailContacts = pgTable("email_contacts", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  email: text("email").notNull(),
  name: text("name"),
  source: text("source"),
  confirmed: boolean("confirmed").default(false),
  confirmToken: text("confirm_token"),
  unsubscribed: boolean("unsubscribed").default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_email_contacts_user_id").on(table.userId),
  uniqueIndex("idx_email_contacts_user_email").on(table.userId, table.email),
]);

export const contactMessages = pgTable("contact_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  linkId: uuid("link_id")
    .references(() => links.id, { onDelete: "cascade" })
    .notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_contact_messages_user_id").on(table.userId),
  index("idx_contact_messages_link_id").on(table.linkId),
]);

// ─── Pages (multi-page support) ───

export const pages = pgTable("pages", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  title: text("title").notNull(),
  slug: text("slug").unique().notNull(),
  description: text("description"),
  displayName: text("display_name"),
  bio: text("bio"),
  avatarUrl: text("avatar_url"),
  profileVideoUrl: text("profile_video_url"),
  isMain: boolean("is_main").default(false).notNull(),
  isActive: boolean("is_active").default(true).notNull(),
  themeId: text("theme_id"),
  backgroundColor: text("background_color"),
  backgroundGradient: text("background_gradient"),
  buttonStyle: text("button_style"),
  buttonColor: text("button_color"),
  buttonTextColor: text("button_text_color"),
  textColor: text("text_color"),
  fontFamily: text("font_family"),
  socialIcons: jsonb("social_icons")
    .$type<{ platform: string; url: string }[]>()
    .default([]),
  backgroundImage: text("background_image"),
  wallpaperStyle: text("wallpaper_style"),
  gradientStartColor: text("gradient_start_color"),
  gradientEndColor: text("gradient_end_color"),
  gradientDirection: text("gradient_direction"),
  headerLayout: text("header_layout"),
  titleSize: text("title_size"),
  buttonShape: text("button_shape"),
  titleColor: text("title_color"),
  seoTitle: text("seo_title"),
  seoDescription: text("seo_description"),
  ogImage: text("og_image"),
  customCss: text("custom_css"),
  showBranding: boolean("show_branding"),
  bioEnabled: boolean("bio_enabled"),
  emailContactEnabled: boolean("email_contact_enabled"),
  deeplinkBannerEnabled: boolean("deeplink_banner_enabled"),
  sectionOrder: jsonb("section_order")
    .$type<string[]>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_pages_user_id").on(table.userId),
  index("idx_pages_slug").on(table.slug),
]);

export const pageLinks = pgTable("page_links", {
  id: uuid("id").defaultRandom().primaryKey(),
  pageId: uuid("page_id")
    .references(() => pages.id, { onDelete: "cascade" })
    .notNull(),
  linkId: uuid("link_id")
    .references(() => links.id, { onDelete: "cascade" })
    .notNull(),
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_page_links_page_id").on(table.pageId),
  uniqueIndex("idx_page_links_page_id_link_id").on(table.pageId, table.linkId),
]);

// ─── Deep Links (standalone) ───

export const deeplinks = pgTable("deeplinks", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  code: text("code").unique().notNull(),
  originalUrl: text("original_url").notNull(),
  platform: text("platform"),
  title: text("title"),
  clickCount: integer("click_count").default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_deeplinks_code").on(table.code),
  index("idx_deeplinks_user_id").on(table.userId),
]);

// ─── Blog ───

export const blogStatusEnum = pgEnum("blog_status", ["draft", "published"]);

export const blogPosts = pgTable("blog_posts", {
  id: uuid("id").defaultRandom().primaryKey(),
  slug: text("slug").unique().notNull(),
  title: text("title").notNull(),
  excerpt: text("excerpt"),
  content: text("content").notNull(),
  coverImage: text("cover_image"),
  status: blogStatusEnum("status").default("draft").notNull(),
  tags: jsonb("tags").$type<string[]>().default([]),
  metaTitle: text("meta_title"),
  metaDescription: text("meta_description"),
  publishedAt: timestamp("published_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_blog_posts_slug").on(table.slug),
  index("idx_blog_posts_status").on(table.status),
]);

// ─── Agency ───

export const agencyRoleEnum = pgEnum("agency_role", ["owner", "admin", "member"]);

export const agencies = pgTable("agencies", {
  id: uuid("id").defaultRandom().primaryKey(),
  name: text("name").notNull(),
  ownerId: uuid("owner_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  logoUrl: text("logo_url"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const agencyMembers = pgTable("agency_members", {
  id: uuid("id").defaultRandom().primaryKey(),
  agencyId: uuid("agency_id")
    .references(() => agencies.id, { onDelete: "cascade" })
    .notNull(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  role: agencyRoleEnum("role").default("member").notNull(),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
}, (table) => [
  index("idx_agency_members_agency_id").on(table.agencyId),
  index("idx_agency_members_user_id").on(table.userId),
]);

export const agencyInvites = pgTable("agency_invites", {
  id: uuid("id").defaultRandom().primaryKey(),
  agencyId: uuid("agency_id")
    .references(() => agencies.id, { onDelete: "cascade" })
    .notNull(),
  email: text("email").notNull(),
  role: agencyRoleEnum("role").default("member").notNull(),
  token: text("token").unique().notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Support Tickets ───

export const ticketStatusEnum = pgEnum("ticket_status", [
  "open",
  "answered",
  "closed",
]);

export const supportTickets = pgTable("support_tickets", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  subject: text("subject").notNull(),
  status: ticketStatusEnum("status").default("open").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_support_tickets_user_id").on(table.userId),
]);

export const supportMessages = pgTable("support_messages", {
  id: uuid("id").defaultRandom().primaryKey(),
  ticketId: uuid("ticket_id")
    .references(() => supportTickets.id, { onDelete: "cascade" })
    .notNull(),
  senderId: uuid("sender_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  isAdmin: boolean("is_admin").default(false).notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_support_messages_ticket_id").on(table.ticketId),
  index("idx_support_messages_sender_id").on(table.senderId),
]);

// ─── Referrals ───

export const referrals = pgTable("referrals", {
  id: uuid("id").defaultRandom().primaryKey(),
  referrerUserId: uuid("referrer_user_id").references(() => users.id, { onDelete: "set null" }),
  referrerSlug: text("referrer_slug").notNull(),
  visitorIp: text("visitor_ip"),
  visitorUa: text("visitor_ua"),
  converted: boolean("converted").default(false),
  convertedUserId: uuid("converted_user_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  convertedAt: timestamp("converted_at"),
}, (table) => [
  index("idx_referrals_referrer_user_id").on(table.referrerUserId),
]);

// ─── Early Access Emails ───

export const earlyAccessEmails = pgTable("early_access_emails", {
  id: uuid("id").defaultRandom().primaryKey(),
  email: text("email").unique().notNull(),
  source: text("source"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Digest Emails ───

export const digestEmails = pgTable("digest_emails", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  sentAt: timestamp("sent_at").defaultNow().notNull(),
  weekStart: date("week_start").notNull(),
  weekEnd: date("week_end").notNull(),
  totalClicks: integer("total_clicks"),
  prevClicks: integer("prev_clicks"),
  topLinkName: varchar("top_link_name", { length: 255 }),
  topLinkClicks: integer("top_link_clicks"),
  resendId: varchar("resend_id", { length: 255 }),
  status: varchar("status", { length: 20 }).default("sent"),
}, (table) => [
  index("idx_digest_emails_user_id").on(table.userId),
]);

// ─── Referral Codes ───

export const referralCodes = pgTable("referral_codes", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .unique(),
  code: text("code").unique().notNull(),
  uses: integer("uses").default(0),
  successfulRefs: integer("successful_refs").default(0),
  proMonthsEarned: integer("pro_months_earned").default(0),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// ─── Deep Link Analytics ───

export const deeplinkClicks = pgTable("deeplink_clicks", {
  id: uuid("id").defaultRandom().primaryKey(),
  linkId: uuid("link_id").references(() => links.id, { onDelete: "set null" }),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  targetPlatform: varchar("target_platform", { length: 50 }),
  sourceApp: varchar("source_app", { length: 50 }),
  os: varchar("os", { length: 10 }),
  strategy: varchar("strategy", { length: 20 }),
  strategySuccess: boolean("strategy_success"),
  iosResult: varchar("ios_result", { length: 20 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_deeplink_clicks_link_id").on(table.linkId),
  index("idx_deeplink_clicks_user_id").on(table.userId),
  index("idx_deeplink_clicks_created_at").on(table.createdAt),
]);

// ─── Device Tokens (Push Notifications) ───

export const deviceTokens = pgTable("device_tokens", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id")
    .references(() => users.id, { onDelete: "cascade" })
    .notNull(),
  token: text("token").notNull(),
  platform: text("platform").default("ios").notNull(),
  deviceId: text("device_id").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_device_tokens_user_id").on(table.userId),
]);

// Type exports
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;
export type Profile = typeof profiles.$inferSelect;
export type NewProfile = typeof profiles.$inferInsert;
export type Link = typeof links.$inferSelect;
export type NewLink = typeof links.$inferInsert;
export type Subscription = typeof subscriptions.$inferSelect;
export type DigitalProduct = typeof digitalProducts.$inferSelect;
export type NewDigitalProduct = typeof digitalProducts.$inferInsert;
export type Agency = typeof agencies.$inferSelect;
export type NewAgency = typeof agencies.$inferInsert;
export type AgencyMember = typeof agencyMembers.$inferSelect;
export type AgencyInvite = typeof agencyInvites.$inferSelect;
export type SupportTicket = typeof supportTickets.$inferSelect;
export type SupportMessage = typeof supportMessages.$inferSelect;
export type BlogPost = typeof blogPosts.$inferSelect;
export type NewBlogPost = typeof blogPosts.$inferInsert;
export type Deeplink = typeof deeplinks.$inferSelect;
export type NewDeeplink = typeof deeplinks.$inferInsert;
export type Page = typeof pages.$inferSelect;
export type NewPage = typeof pages.$inferInsert;
export type PageLink = typeof pageLinks.$inferSelect;
export type Referral = typeof referrals.$inferSelect;
export type EarlyAccessEmail = typeof earlyAccessEmails.$inferSelect;
export type ReferralCode = typeof referralCodes.$inferSelect;
export type DigestEmail = typeof digestEmails.$inferSelect;
export type NewDigestEmail = typeof digestEmails.$inferInsert;
export type EmailContact = typeof emailContacts.$inferSelect;
export type NewEmailContact = typeof emailContacts.$inferInsert;
export type DeeplinkClick = typeof deeplinkClicks.$inferSelect;
export type NewDeeplinkClick = typeof deeplinkClicks.$inferInsert;
