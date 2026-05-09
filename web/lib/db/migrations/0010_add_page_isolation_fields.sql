-- Add per-page isolation fields so each page is fully independent
-- These fields previously only existed on the global "profiles" table

ALTER TABLE "pages" ADD COLUMN "title_color" text DEFAULT '#ffffff';
ALTER TABLE "pages" ADD COLUMN "seo_title" text;
ALTER TABLE "pages" ADD COLUMN "seo_description" text;
ALTER TABLE "pages" ADD COLUMN "og_image" text;
ALTER TABLE "pages" ADD COLUMN "custom_css" text;
ALTER TABLE "pages" ADD COLUMN "show_branding" boolean DEFAULT true;
ALTER TABLE "pages" ADD COLUMN "bio_enabled" boolean DEFAULT true;
ALTER TABLE "pages" ADD COLUMN "email_contact_enabled" boolean DEFAULT false;
ALTER TABLE "pages" ADD COLUMN "deeplink_banner_enabled" boolean DEFAULT false;
ALTER TABLE "pages" ADD COLUMN "section_order" jsonb DEFAULT '["deeplink","bio","email-contact","featured-links"]';
