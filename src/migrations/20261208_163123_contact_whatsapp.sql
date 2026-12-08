-- Hause Interiors - schema update for Supabase (Postgres)
--
-- Extracted verbatim from src/migrations/20261208_163123_contact_whatsapp.ts, which is what
-- `payload migrate` would run. Paste the whole file into the Supabase SQL
-- editor and run it once.
--
-- Wrapped in a transaction: if any statement fails nothing is applied, so you
-- can fix it and re-run rather than being left half-migrated.
--
-- The final INSERT records the migration in `payload_migrations`. Without it
-- Payload treats the migration as outstanding and tries to apply it again on
-- the next deploy, which then fails on objects that already exist.

BEGIN;
   ALTER TABLE "pages_blocks_contact_details" ADD COLUMN "whatsapp" varchar;
  ALTER TABLE "_pages_v_blocks_contact_details" ADD COLUMN "whatsapp" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "footer_contact_whatsapp" varchar;

-- Mark this migration as applied, exactly as `payload migrate` would.
-- The batch number continues from whatever is already recorded, so the
-- history stays in order however many updates come later.
INSERT INTO "payload_migrations" ("name", "batch", "updated_at", "created_at")
SELECT '20261208_163123_contact_whatsapp', COALESCE(MAX("batch"), 0) + 1, now(), now() FROM "payload_migrations";

COMMIT;
