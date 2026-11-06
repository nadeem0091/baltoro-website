import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Update 02+03 E1: delivery days per shipping zone. Additive only.
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "marketplace_settings_shipping_fees" ADD COLUMN "days_min" numeric;
  ALTER TABLE "marketplace_settings_shipping_fees" ADD COLUMN "days_max" numeric;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "marketplace_settings_shipping_fees" DROP COLUMN IF EXISTS "days_min";
  ALTER TABLE "marketplace_settings_shipping_fees" DROP COLUMN IF EXISTS "days_max";`)
}
