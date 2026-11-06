import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Update 02+03 Part D: origins become a tree (Country → Region → Locality) with area-level
// coordinates, aliases, gems found there and a seller-suggestion status. Additive only.
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_origins_kind" AS ENUM('country', 'region', 'locality');
  CREATE TYPE "public"."enum_origins_status" AS ENUM('approved', 'pending');
  CREATE TABLE "origins_breadcrumbs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"doc_id" integer,
  	"url" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "origins_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  ALTER TABLE "origins" ADD COLUMN "kind" "enum_origins_kind" DEFAULT 'locality' NOT NULL;
  ALTER TABLE "origins" ADD COLUMN "status" "enum_origins_status" DEFAULT 'approved';
  ALTER TABLE "origins" ADD COLUMN "suggested_by_id" integer;
  ALTER TABLE "origins" ADD COLUMN "lat" numeric;
  ALTER TABLE "origins" ADD COLUMN "lng" numeric;
  ALTER TABLE "origins" ADD COLUMN "suggestion_note" varchar;
  ALTER TABLE "origins" ADD COLUMN "parent_id" integer;
  ALTER TABLE "origins_rels" ADD COLUMN "gem_types_id" integer;
  ALTER TABLE "origins_breadcrumbs" ADD CONSTRAINT "origins_breadcrumbs_doc_id_origins_id_fk" FOREIGN KEY ("doc_id") REFERENCES "public"."origins"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "origins_breadcrumbs" ADD CONSTRAINT "origins_breadcrumbs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."origins"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "origins_texts" ADD CONSTRAINT "origins_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."origins"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "origins_breadcrumbs_order_idx" ON "origins_breadcrumbs" USING btree ("_order");
  CREATE INDEX "origins_breadcrumbs_parent_id_idx" ON "origins_breadcrumbs" USING btree ("_parent_id");
  CREATE INDEX "origins_breadcrumbs_doc_idx" ON "origins_breadcrumbs" USING btree ("doc_id");
  CREATE INDEX "origins_texts_order_parent" ON "origins_texts" USING btree ("order","parent_id");
  ALTER TABLE "origins" ADD CONSTRAINT "origins_suggested_by_id_users_id_fk" FOREIGN KEY ("suggested_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "origins" ADD CONSTRAINT "origins_parent_id_origins_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."origins"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "origins_rels" ADD CONSTRAINT "origins_rels_gem_types_fk" FOREIGN KEY ("gem_types_id") REFERENCES "public"."gem_types"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "origins_suggested_by_idx" ON "origins" USING btree ("suggested_by_id");
  CREATE INDEX "origins_parent_idx" ON "origins" USING btree ("parent_id");
  CREATE INDEX "origins_rels_gem_types_id_idx" ON "origins_rels" USING btree ("gem_types_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  DROP TABLE IF EXISTS "origins_breadcrumbs" CASCADE;
  DROP TABLE IF EXISTS "origins_texts" CASCADE;
  ALTER TABLE "origins" DROP CONSTRAINT IF EXISTS "origins_suggested_by_id_users_id_fk";
  
  ALTER TABLE "origins" DROP CONSTRAINT IF EXISTS "origins_parent_id_origins_id_fk";
  
  ALTER TABLE "origins_rels" DROP CONSTRAINT IF EXISTS "origins_rels_gem_types_fk";
  
  DROP INDEX IF EXISTS "origins_suggested_by_idx";
  DROP INDEX IF EXISTS "origins_parent_idx";
  DROP INDEX IF EXISTS "origins_rels_gem_types_id_idx";
  ALTER TABLE "origins" DROP COLUMN IF EXISTS "kind";
  ALTER TABLE "origins" DROP COLUMN IF EXISTS "status";
  ALTER TABLE "origins" DROP COLUMN IF EXISTS "suggested_by_id";
  ALTER TABLE "origins" DROP COLUMN IF EXISTS "lat";
  ALTER TABLE "origins" DROP COLUMN IF EXISTS "lng";
  ALTER TABLE "origins" DROP COLUMN IF EXISTS "suggestion_note";
  ALTER TABLE "origins" DROP COLUMN IF EXISTS "parent_id";
  ALTER TABLE "origins_rels" DROP COLUMN IF EXISTS "gem_types_id";
  DROP TYPE IF EXISTS "public"."enum_origins_kind";
  DROP TYPE IF EXISTS "public"."enum_origins_status";`)
}
