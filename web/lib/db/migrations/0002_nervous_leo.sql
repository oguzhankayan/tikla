CREATE TABLE "deeplinks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"code" text NOT NULL,
	"original_url" text NOT NULL,
	"platform" text,
	"title" text,
	"click_count" integer DEFAULT 0,
	"is_active" boolean DEFAULT true,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "deeplinks_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "digest_emails" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"sent_at" timestamp DEFAULT now(),
	"week_start" date NOT NULL,
	"week_end" date NOT NULL,
	"total_clicks" integer,
	"prev_clicks" integer,
	"top_link_name" varchar(255),
	"top_link_clicks" integer,
	"resend_id" varchar(255),
	"status" varchar(20) DEFAULT 'sent'
);
--> statement-breakpoint
CREATE TABLE "early_access_emails" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"source" text,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "early_access_emails_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "page_links" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"page_id" uuid NOT NULL,
	"link_id" uuid NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"title" text NOT NULL,
	"slug" text NOT NULL,
	"description" text,
	"is_main" boolean DEFAULT false NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"theme_id" text DEFAULT 'default',
	"background_color" text DEFAULT '#ffffff',
	"background_gradient" text,
	"button_style" text DEFAULT 'rounded',
	"button_color" text DEFAULT '#6c47ff',
	"button_text_color" text DEFAULT '#ffffff',
	"text_color" text DEFAULT '#111827',
	"font_family" text DEFAULT 'Sora',
	"social_icons" jsonb DEFAULT '[]'::jsonb,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "pages_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "referral_codes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid,
	"code" text NOT NULL,
	"uses" integer DEFAULT 0,
	"successful_refs" integer DEFAULT 0,
	"pro_months_earned" integer DEFAULT 0,
	"created_at" timestamp DEFAULT now(),
	CONSTRAINT "referral_codes_user_id_unique" UNIQUE("user_id"),
	CONSTRAINT "referral_codes_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "referrals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"referrer_user_id" uuid,
	"referrer_slug" text NOT NULL,
	"visitor_ip" text,
	"visitor_ua" text,
	"converted" boolean DEFAULT false,
	"converted_user_id" uuid,
	"created_at" timestamp DEFAULT now(),
	"converted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "profiles" ALTER COLUMN "button_color" SET DEFAULT '#6c47ff';--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "digest_unsubscribed" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "activated_at" timestamp;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "trial_ends_at" timestamp;--> statement-breakpoint
ALTER TABLE "deeplinks" ADD CONSTRAINT "deeplinks_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "digest_emails" ADD CONSTRAINT "digest_emails_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_links" ADD CONSTRAINT "page_links_page_id_pages_id_fk" FOREIGN KEY ("page_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "page_links" ADD CONSTRAINT "page_links_link_id_links_id_fk" FOREIGN KEY ("link_id") REFERENCES "public"."links"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pages" ADD CONSTRAINT "pages_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "referral_codes" ADD CONSTRAINT "referral_codes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_referrer_user_id_users_id_fk" FOREIGN KEY ("referrer_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "referrals" ADD CONSTRAINT "referrals_converted_user_id_users_id_fk" FOREIGN KEY ("converted_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_deeplinks_code" ON "deeplinks" USING btree ("code");--> statement-breakpoint
CREATE INDEX "idx_deeplinks_user_id" ON "deeplinks" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_page_links_page_id" ON "page_links" USING btree ("page_id");--> statement-breakpoint
CREATE INDEX "idx_pages_user_id" ON "pages" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_pages_slug" ON "pages" USING btree ("slug");