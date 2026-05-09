-- Drop default values from pages design columns so they start as NULL.
-- This allows the pv() helper to correctly fall back to profile-level values
-- for main pages, ensuring existing users' customizations are preserved.

-- Drop column defaults
ALTER TABLE "pages" ALTER COLUMN "theme_id" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "background_color" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "button_style" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "button_color" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "button_text_color" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "text_color" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "font_family" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "wallpaper_style" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "gradient_direction" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "header_layout" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "title_size" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "button_shape" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "title_color" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "show_branding" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "bio_enabled" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "email_contact_enabled" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "deeplink_banner_enabled" DROP DEFAULT;
ALTER TABLE "pages" ALTER COLUMN "section_order" DROP DEFAULT;

-- Nullify design columns on main pages that still have the original default values.
-- This ensures existing users' profile-level customizations take effect via pv() fallback.
-- Pages where users have explicitly customized (saved via the customize dialog) will have
-- non-default values and won't be affected.
UPDATE "pages" SET
  theme_id = NULL,
  background_color = NULL,
  button_style = NULL,
  button_color = NULL,
  button_text_color = NULL,
  text_color = NULL,
  font_family = NULL,
  wallpaper_style = NULL,
  gradient_direction = NULL,
  header_layout = NULL,
  title_size = NULL,
  button_shape = NULL,
  title_color = NULL,
  show_branding = NULL,
  bio_enabled = NULL,
  email_contact_enabled = NULL,
  deeplink_banner_enabled = NULL,
  section_order = NULL
WHERE is_main = true
  AND theme_id = 'default'
  AND background_color = '#ffffff'
  AND button_color = '#6c47ff'
  AND text_color = '#111827'
  AND font_family = 'Sora';
