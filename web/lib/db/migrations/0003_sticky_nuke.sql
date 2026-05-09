-- Add per-page appearance fields so each page can have independent design settings
ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "background_image" text;
ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "wallpaper_style" text DEFAULT 'fill';
ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "gradient_start_color" text;
ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "gradient_end_color" text;
ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "gradient_direction" text DEFAULT 'to bottom';
ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "header_layout" text DEFAULT 'classic';
ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "title_size" text DEFAULT 'small';
ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "button_shape" text DEFAULT 'rounded';
