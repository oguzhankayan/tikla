ALTER TABLE users
  ADD COLUMN IF NOT EXISTS onboarding_completed boolean DEFAULT false NOT NULL;

-- Mark all existing users as onboarded so they don't get sent to onboarding
UPDATE users SET onboarding_completed = true WHERE onboarding_completed = false;
