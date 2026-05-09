-- Add referred_by_code to users table for tracking referral source
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "referred_by_code" text;
