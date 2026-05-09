CREATE TABLE IF NOT EXISTS referrals (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  referrer_user_id  UUID REFERENCES users(id) ON DELETE SET NULL,
  referrer_slug     TEXT NOT NULL,
  visitor_ip        TEXT,
  visitor_ua        TEXT,
  converted         BOOLEAN DEFAULT false,
  converted_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at        TIMESTAMP DEFAULT now(),
  converted_at      TIMESTAMP
);

CREATE TABLE IF NOT EXISTS early_access_emails (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email      VARCHAR(255) UNIQUE NOT NULL,
  source     VARCHAR(50),
  created_at TIMESTAMP DEFAULT now()
);

CREATE TABLE IF NOT EXISTS referral_codes (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id           UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  code              VARCHAR(20) UNIQUE NOT NULL,
  uses              INTEGER DEFAULT 0,
  successful_refs   INTEGER DEFAULT 0,
  pro_months_earned INTEGER DEFAULT 0,
  created_at        TIMESTAMP DEFAULT now()
);
