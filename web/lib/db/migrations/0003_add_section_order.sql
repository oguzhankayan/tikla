-- Add missing section_order column to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS section_order jsonb DEFAULT '["deeplink", "bio", "email-contact", "featured-links"]';
