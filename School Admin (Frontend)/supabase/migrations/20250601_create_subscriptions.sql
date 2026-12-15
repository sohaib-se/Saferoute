-- ─────────────────────────────────────────────────────────────
-- SafeRoute — Subscription tables + storage bucket
-- Run this in the Supabase SQL Editor (or via `supabase db push`).
-- ─────────────────────────────────────────────────────────────

-- 1. Subscription requests submitted by schools from the landing page
CREATE TABLE IF NOT EXISTS subscription_requests (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id       UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  school_name     TEXT NOT NULL,
  admin_name      TEXT,
  email           TEXT,
  phone           TEXT,
  plan            TEXT NOT NULL CHECK (plan IN ('basic', 'premium', 'business')),
  billing_cycle   TEXT NOT NULL CHECK (billing_cycle IN ('monthly', 'yearly')),
  amount          INTEGER NOT NULL,
  currency        TEXT NOT NULL DEFAULT 'PKR',
  payment_method  TEXT,
  reference_note  TEXT,
  screenshot_url  TEXT,
  screenshot_name TEXT,
  status          TEXT NOT NULL DEFAULT 'pending'
                  CHECK (status IN ('pending', 'approved', 'declined')),
  notes           TEXT,
  submitted_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at     TIMESTAMPTZ,
  reviewed_by     TEXT
);

-- 2. Active / historical subscriptions (created on super admin approval)
CREATE TABLE IF NOT EXISTS subscriptions (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  school_id      UUID NOT NULL REFERENCES schools(id) ON DELETE CASCADE,
  request_id     UUID REFERENCES subscription_requests(id),
  plan           TEXT NOT NULL CHECK (plan IN ('basic', 'premium', 'business')),
  billing_cycle  TEXT NOT NULL CHECK (billing_cycle IN ('monthly', 'yearly')),
  amount         INTEGER NOT NULL,
  currency       TEXT NOT NULL DEFAULT 'PKR',
  status         TEXT NOT NULL DEFAULT 'active'
                 CHECK (status IN ('active', 'expired', 'cancelled')),
  starts_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at     TIMESTAMPTZ NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_subscription_requests_school
  ON subscription_requests(school_id);
CREATE INDEX IF NOT EXISTS idx_subscription_requests_status
  ON subscription_requests(status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_school
  ON subscriptions(school_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status
  ON subscriptions(status);

-- 3. Storage bucket for payment screenshots (public read)
INSERT INTO storage.buckets (id, name, public)
VALUES ('subscription-screenshots', 'subscription-screenshots', true)
ON CONFLICT (id) DO NOTHING;

-- 4. Table policies so the anon-key web client can read/write.
--    (Matches the existing permissive posture used by the school admin panel.)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'subscription_requests'
      AND policyname = 'sr_requests_all_anon'
  ) THEN
    EXECUTE 'CREATE POLICY sr_requests_all_anon ON subscription_requests
             FOR ALL TO anon, authenticated USING (true) WITH CHECK (true)';
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'subscriptions'
      AND policyname = 'sr_subs_all_anon'
  ) THEN
    EXECUTE 'CREATE POLICY sr_subs_all_anon ON subscriptions
             FOR ALL TO anon, authenticated USING (true) WITH CHECK (true)';
  END IF;
END $$;

-- 5. Storage policies for the screenshot bucket.
--    INSERT lets the school admin web client (anon key) upload receipts;
--    SELECT lets the super admin panel render the public URLs;
--    UPDATE is included for completeness/robustness.
DROP POLICY IF EXISTS sr_screenshots_insert ON storage.objects;
CREATE POLICY sr_screenshots_insert ON storage.objects
  FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'subscription-screenshots');

DROP POLICY IF EXISTS sr_screenshots_select ON storage.objects;
CREATE POLICY sr_screenshots_select ON storage.objects
  FOR SELECT TO anon, authenticated
  USING (bucket_id = 'subscription-screenshots');

DROP POLICY IF EXISTS sr_screenshots_update ON storage.objects;
CREATE POLICY sr_screenshots_update ON storage.objects
  FOR UPDATE TO anon, authenticated
  USING (bucket_id = 'subscription-screenshots')
  WITH CHECK (bucket_id = 'subscription-screenshots');
