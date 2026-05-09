-- Add new appearance/customization fields to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS wallpaper_style text DEFAULT 'fill';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS gradient_start_color text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS gradient_end_color text;
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS gradient_direction text DEFAULT 'to bottom';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS header_layout text DEFAULT 'classic';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS title_size text DEFAULT 'small';
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS button_shape text DEFAULT 'rounded';
