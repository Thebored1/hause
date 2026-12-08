import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_contact_details" ADD COLUMN "whatsapp" varchar;
  ALTER TABLE "_pages_v_blocks_contact_details" ADD COLUMN "whatsapp" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "footer_contact_whatsapp" varchar;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "pages_blocks_contact_details" DROP COLUMN "whatsapp";
  ALTER TABLE "_pages_v_blocks_contact_details" DROP COLUMN "whatsapp";
  ALTER TABLE "site_settings" DROP COLUMN "footer_contact_whatsapp";`)
}
