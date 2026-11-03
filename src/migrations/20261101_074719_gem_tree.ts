import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Update 02+03 B1: the gem tree (parent, level, menu flag, aliases, sources, suggestions) and specimen details
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_stones_specimen_size_class" AS ENUM('thumbnail', 'miniature', 'small-cabinet', 'cabinet', 'museum');
  CREATE TYPE "public"."enum_gem_types_level" AS ENUM('family', 'gem', 'type', 'subtype');
  CREATE TYPE "public"."enum_gem_types_status" AS ENUM('approved', 'pending');
  CREATE TABLE "stones_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "gem_types_breadcrumbs" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"doc_id" integer,
  	"url" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "gem_types_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  ALTER TABLE "stones" ADD COLUMN "specimen_matrix" varchar;
  ALTER TABLE "stones" ADD COLUMN "specimen_size_class" "enum_stones_specimen_size_class";
  ALTER TABLE "gem_types" ADD COLUMN "level" "enum_gem_types_level" DEFAULT 'gem' NOT NULL;
  ALTER TABLE "gem_types" ADD COLUMN "menu_gem" boolean DEFAULT false;
  ALTER TABLE "gem_types" ADD COLUMN "status" "enum_gem_types_status" DEFAULT 'approved';
  ALTER TABLE "gem_types" ADD COLUMN "suggested_by_id" integer;
  ALTER TABLE "gem_types" ADD COLUMN "url_gem" varchar;
  ALTER TABLE "gem_types" ADD COLUMN "species" varchar;
  ALTER TABLE "gem_types" ADD COLUMN "found_in_pakistan" boolean DEFAULT false;
  ALTER TABLE "gem_types" ADD COLUMN "suggestion_note" varchar;
  ALTER TABLE "gem_types" ADD COLUMN "parent_id" integer;
  ALTER TABLE "stones_texts" ADD CONSTRAINT "stones_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."stones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gem_types_breadcrumbs" ADD CONSTRAINT "gem_types_breadcrumbs_doc_id_gem_types_id_fk" FOREIGN KEY ("doc_id") REFERENCES "public"."gem_types"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "gem_types_breadcrumbs" ADD CONSTRAINT "gem_types_breadcrumbs_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gem_types"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gem_types_texts" ADD CONSTRAINT "gem_types_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."gem_types"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "stones_texts_order_parent" ON "stones_texts" USING btree ("order","parent_id");
  CREATE INDEX "gem_types_breadcrumbs_order_idx" ON "gem_types_breadcrumbs" USING btree ("_order");
  CREATE INDEX "gem_types_breadcrumbs_parent_id_idx" ON "gem_types_breadcrumbs" USING btree ("_parent_id");
  CREATE INDEX "gem_types_breadcrumbs_doc_idx" ON "gem_types_breadcrumbs" USING btree ("doc_id");
  CREATE INDEX "gem_types_texts_order_parent" ON "gem_types_texts" USING btree ("order","parent_id");
  ALTER TABLE "gem_types" ADD CONSTRAINT "gem_types_suggested_by_id_users_id_fk" FOREIGN KEY ("suggested_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "gem_types" ADD CONSTRAINT "gem_types_parent_id_gem_types_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."gem_types"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "gem_types_suggested_by_idx" ON "gem_types" USING btree ("suggested_by_id");
  CREATE INDEX "gem_types_url_gem_idx" ON "gem_types" USING btree ("url_gem");
  CREATE INDEX "gem_types_parent_idx" ON "gem_types" USING btree ("parent_id");`)
  // Every existing gem type is a gem of its own in the menu, and its stones keep their addresses
  await db.execute(sql`UPDATE "gem_types" SET "menu_gem" = true, "url_gem" = "slug";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "stones_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "gem_types_breadcrumbs" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "gem_types_texts" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "stones_texts" CASCADE;
  DROP TABLE "gem_types_breadcrumbs" CASCADE;
  DROP TABLE "gem_types_texts" CASCADE;
  ALTER TABLE "gem_types" DROP CONSTRAINT "gem_types_suggested_by_id_users_id_fk";
  
  ALTER TABLE "gem_types" DROP CONSTRAINT "gem_types_parent_id_gem_types_id_fk";
  
  DROP INDEX "gem_types_suggested_by_idx";
  DROP INDEX "gem_types_url_gem_idx";
  DROP INDEX "gem_types_parent_idx";
  ALTER TABLE "stones" DROP COLUMN "specimen_matrix";
  ALTER TABLE "stones" DROP COLUMN "specimen_size_class";
  ALTER TABLE "gem_types" DROP COLUMN "level";
  ALTER TABLE "gem_types" DROP COLUMN "menu_gem";
  ALTER TABLE "gem_types" DROP COLUMN "status";
  ALTER TABLE "gem_types" DROP COLUMN "suggested_by_id";
  ALTER TABLE "gem_types" DROP COLUMN "url_gem";
  ALTER TABLE "gem_types" DROP COLUMN "species";
  ALTER TABLE "gem_types" DROP COLUMN "found_in_pakistan";
  ALTER TABLE "gem_types" DROP COLUMN "suggestion_note";
  ALTER TABLE "gem_types" DROP COLUMN "parent_id";
  DROP TYPE "public"."enum_stones_specimen_size_class";
  DROP TYPE "public"."enum_gem_types_level";
  DROP TYPE "public"."enum_gem_types_status";`)
}
