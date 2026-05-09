-- Add per-page profile fields so each page can have its own avatar, display name, bio, and profile video
ALTER TABLE "pages" ADD COLUMN "display_name" text;
ALTER TABLE "pages" ADD COLUMN "bio" text;
ALTER TABLE "pages" ADD COLUMN "avatar_url" text;
ALTER TABLE "pages" ADD COLUMN "profile_video_url" text;
