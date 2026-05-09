CREATE TABLE "deeplink_clicks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"link_id" uuid,
	"user_id" uuid,
	"target_platform" varchar(50),
	"source_app" varchar(50),
	"os" varchar(10),
	"strategy" varchar(20),
	"strategy_success" boolean,
	"ios_result" varchar(20),
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "digest_emails" ALTER COLUMN "sent_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "early_access_emails" ALTER COLUMN "created_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "pages" ALTER COLUMN "theme_id" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "pages" ALTER COLUMN "background_color" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "pages" ALTER COLUMN "button_style" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "pages" ALTER COLUMN "button_color" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "pages" ALTER COLUMN "button_text_color" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "pages" ALTER COLUMN "text_color" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "pages" ALTER COLUMN "font_family" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "pages" ALTER COLUMN "wallpaper_style" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "pages" ALTER COLUMN "gradient_direction" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "pages" ALTER COLUMN "header_layout" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "pages" ALTER COLUMN "title_size" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "pages" ALTER COLUMN "button_shape" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "referral_codes" ALTER COLUMN "created_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "referrals" ALTER COLUMN "created_at" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "email_contacts" ADD COLUMN "confirmed" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "email_contacts" ADD COLUMN "confirm_token" text;--> statement-breakpoint
ALTER TABLE "email_contacts" ADD COLUMN "unsubscribed" boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE "pages" ADD COLUMN "title_color" text;--> statement-breakpoint
ALTER TABLE "pages" ADD COLUMN "seo_title" text;--> statement-breakpoint
ALTER TABLE "pages" ADD COLUMN "seo_description" text;--> statement-breakpoint
ALTER TABLE "pages" ADD COLUMN "og_image" text;--> statement-breakpoint
ALTER TABLE "pages" ADD COLUMN "custom_css" text;--> statement-breakpoint
ALTER TABLE "pages" ADD COLUMN "show_branding" boolean;--> statement-breakpoint
ALTER TABLE "pages" ADD COLUMN "bio_enabled" boolean;--> statement-breakpoint
ALTER TABLE "pages" ADD COLUMN "email_contact_enabled" boolean;--> statement-breakpoint
ALTER TABLE "pages" ADD COLUMN "deeplink_banner_enabled" boolean;--> statement-breakpoint
ALTER TABLE "pages" ADD COLUMN "section_order" jsonb;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "iyzico_subscription_ref" text;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "iyzico_customer_ref" text;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "iyzico_plan_ref" text;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD COLUMN "cycle" text DEFAULT 'monthly';--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "all_emails_unsubscribed" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "trial_converted" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "referred_by_code" text;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "first_click_email_sent" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "hundred_clicks_email_sent" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "trial_expired_email_sent" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "trial_expired_reminder_sent" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "payment_failed_at" timestamp;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "payment_failed_email_sent" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "payment_failed_final_email_sent" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "ai_profile_generations" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "deeplink_clicks" ADD CONSTRAINT "deeplink_clicks_link_id_links_id_fk" FOREIGN KEY ("link_id") REFERENCES "public"."links"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "deeplink_clicks" ADD CONSTRAINT "deeplink_clicks_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_deeplink_clicks_link_id" ON "deeplink_clicks" USING btree ("link_id");--> statement-breakpoint
CREATE INDEX "idx_deeplink_clicks_user_id" ON "deeplink_clicks" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_deeplink_clicks_created_at" ON "deeplink_clicks" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "idx_agency_members_user_id" ON "agency_members" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_contact_messages_user_id" ON "contact_messages" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_contact_messages_link_id" ON "contact_messages" USING btree ("link_id");--> statement-breakpoint
CREATE INDEX "idx_digest_emails_user_id" ON "digest_emails" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_email_contacts_user_id" ON "email_contacts" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_email_contacts_user_email" ON "email_contacts" USING btree ("user_id","email");--> statement-breakpoint
CREATE UNIQUE INDEX "idx_page_links_page_id_link_id" ON "page_links" USING btree ("page_id","link_id");--> statement-breakpoint
CREATE INDEX "idx_referrals_referrer_user_id" ON "referrals" USING btree ("referrer_user_id");--> statement-breakpoint
CREATE INDEX "idx_support_messages_ticket_id" ON "support_messages" USING btree ("ticket_id");--> statement-breakpoint
CREATE INDEX "idx_support_messages_sender_id" ON "support_messages" USING btree ("sender_id");--> statement-breakpoint
CREATE INDEX "idx_support_tickets_user_id" ON "support_tickets" USING btree ("user_id");