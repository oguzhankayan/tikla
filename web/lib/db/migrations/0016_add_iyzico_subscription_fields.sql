-- Add iyzico subscription reference fields to subscriptions table
ALTER TABLE "subscriptions" ADD COLUMN IF NOT EXISTS "iyzico_subscription_ref" text;
ALTER TABLE "subscriptions" ADD COLUMN IF NOT EXISTS "iyzico_customer_ref" text;
ALTER TABLE "subscriptions" ADD COLUMN IF NOT EXISTS "iyzico_plan_ref" text;
ALTER TABLE "subscriptions" ADD COLUMN IF NOT EXISTS "cycle" text DEFAULT 'monthly';
