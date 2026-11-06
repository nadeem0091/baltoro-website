import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Update 02+03 E9: ranking weight for real photos. Additive only.
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "marketplace_settings" ADD COLUMN "default_sort_boost_photos" numeric DEFAULT 3;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "marketplace_settings" DROP COLUMN IF EXISTS "default_sort_boost_photos";`)
}
