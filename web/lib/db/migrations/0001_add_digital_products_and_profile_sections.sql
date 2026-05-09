-- Migration: Add digital_products table and profile section toggles
-- Run this against your Neon PostgreSQL database, or use: npm run db:push

-- Add metadata column to links table
ALTER TABLE links
  ADD COLUMN IF NOT EXISTS metadata jsonb;

-- Add new columns to profiles table
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS title_color text DEFAULT '#ffffff',
  ADD COLUMN IF NOT EXISTS bio_enabled boolean DEFAULT true,
  ADD COLUMN IF NOT EXISTS email_contact_enabled boolean DEFAULT false,
  ADD COLUMN IF NOT EXISTS deeplink_banner_enabled boolean DEFAULT false;

-- Update font_family default to Sora (existing rows keep their value)
-- ALTER TABLE profiles ALTER COLUMN font_family SET DEFAULT 'Sora';

-- Create digital_products table
CREATE TABLE IF NOT EXISTS digital_products (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title text NOT NULL,
  description text,
  type text NOT NULL DEFAULT 'downloadable',
  price integer DEFAULT 0,
  currency text DEFAULT 'USD',
  file_url text,
  preview_url text,
  thumbnail_url text,
  is_active boolean DEFAULT true,
  position integer NOT NULL DEFAULT 0,
  sales_count integer DEFAULT 0,
  created_at timestamp DEFAULT now() NOT NULL,
  updated_at timestamp DEFAULT now() NOT NULL
);

-- Create index for faster lookups
CREATE INDEX IF NOT EXISTS idx_digital_products_user_id ON digital_products(user_id);
