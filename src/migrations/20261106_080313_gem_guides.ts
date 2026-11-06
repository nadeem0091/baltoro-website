import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Update 02+03 F: the Gem Guides collection and the Gem Guide settings. Additive only: new tables,
// two new settings columns. The old gem-types guide fields are kept (hidden) until the move is confirmed.
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_gem_guides_localities_activity" AS ENUM('active', 'sporadic', 'historic', 'unknown');
  CREATE TYPE "public"."enum_gem_guides_prices_tier" AS ENUM('commercial', 'good', 'fine', 'exceptional');
  CREATE TYPE "public"."enum_gem_guides_prices_size_band" AS ENUM('any', 'under-1', '1-3', '3-5', '5-10', '10-plus');
  CREATE TYPE "public"."enum_gem_guides_prices_treatment" AS ENUM('either', 'treated', 'untreated', 'unknown');
  CREATE TYPE "public"."enum_gem_guides_prices_unit" AS ENUM('carat', 'gram', 'kg');
  CREATE TYPE "public"."enum_gem_guides_prices_market" AS ENUM('retail', 'wholesale');
  CREATE TYPE "public"."enum_gem_guides_prices_confidence" AS ENUM('high', 'medium', 'low');
  CREATE TYPE "public"."enum_gem_guides_treatments_prevalence" AS ENUM('common', 'occasional', 'rare', 'unknown');
  CREATE TYPE "public"."enum_gem_guides_imitations_kind" AS ENUM('synthetic', 'simulant', 'lookalike');
  CREATE TYPE "public"."enum_gem_guides_status" AS ENUM('draft', 'review', 'published');
  CREATE TYPE "public"."enum_gem_guides_price_visibility" AS ENUM('public', 'trade', 'hidden');
  CREATE TYPE "public"."enum_gem_guides_glance_pakistan" AS ENUM('yes', 'no', 'unconfirmed');
  CREATE TYPE "public"."enum_marketplace_settings_guide_price_visibility" AS ENUM('public', 'trade', 'hidden');
  CREATE TABLE "gem_guides_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"gem_type_id" integer,
  	"color" varchar,
  	"description" varchar,
  	"colors" varchar,
  	"tell_apart" varchar,
  	"rarity" varchar,
  	"cite" varchar
  );
  
  CREATE TABLE "gem_guides_localities" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"origin_id" integer,
  	"country" varchar NOT NULL,
  	"region" varchar,
  	"locality" varchar,
  	"produces" varchar,
  	"activity" "enum_gem_guides_localities_activity" DEFAULT 'unknown',
  	"reputation" varchar,
  	"cite" varchar
  );
  
  CREATE TABLE "gem_guides_prices" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"type" varchar,
  	"origin" varchar,
  	"tier" "enum_gem_guides_prices_tier" NOT NULL,
  	"size_band" "enum_gem_guides_prices_size_band" DEFAULT 'any' NOT NULL,
  	"treatment" "enum_gem_guides_prices_treatment" DEFAULT 'either',
  	"low" numeric NOT NULL,
  	"high" numeric NOT NULL,
  	"currency" varchar DEFAULT 'USD' NOT NULL,
  	"unit" "enum_gem_guides_prices_unit" DEFAULT 'carat' NOT NULL,
  	"market" "enum_gem_guides_prices_market" DEFAULT 'retail' NOT NULL,
  	"as_of" timestamp(3) with time zone NOT NULL,
  	"confidence" "enum_gem_guides_prices_confidence" DEFAULT 'low' NOT NULL,
  	"note" varchar,
  	"cite" varchar
  );
  
  CREATE TABLE "gem_guides_treatments" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"treatment" varchar NOT NULL,
  	"prevalence" "enum_gem_guides_treatments_prevalence" DEFAULT 'unknown',
  	"stability" varchar,
  	"detection" varchar,
  	"value_effect" varchar,
  	"care" varchar,
  	"cite" varchar
  );
  
  CREATE TABLE "gem_guides_imitations" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"kind" "enum_gem_guides_imitations_kind" DEFAULT 'lookalike' NOT NULL,
  	"how_to_tell" varchar,
  	"cite" varchar
  );
  
  CREATE TABLE "gem_guides_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL,
  	"cite" varchar
  );
  
  CREATE TABLE "gem_guides_sources" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"title" varchar NOT NULL,
  	"publisher" varchar,
  	"accessed" timestamp(3) with time zone,
  	"published" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "gem_guides" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "enum_gem_guides_status" DEFAULT 'draft' NOT NULL,
  	"gem_id" integer NOT NULL,
  	"slug" varchar,
  	"price_visibility" "enum_gem_guides_price_visibility",
  	"last_reviewed" timestamp(3) with time zone,
  	"review_again" timestamp(3) with time zone,
  	"reviewer_id" integer,
  	"title" varchar NOT NULL,
  	"summary" varchar,
  	"glance_family" varchar,
  	"glance_color_range" varchar,
  	"glance_hardness" varchar,
  	"glance_birthstone" varchar,
  	"glance_anniversary" varchar,
  	"glance_main_origins" varchar,
  	"glance_price_overview" varchar,
  	"glance_durability" varchar,
  	"glance_pakistan" "enum_gem_guides_glance_pakistan" DEFAULT 'unconfirmed',
  	"glance_pakistan_note" varchar,
  	"glance_cite" varchar,
  	"about" varchar,
  	"color_notes" varchar,
  	"about_cite" varchar,
  	"properties_formula" varchar,
  	"properties_crystal_system" varchar,
  	"properties_hardness" varchar,
  	"properties_toughness" varchar,
  	"properties_refractive_index" varchar,
  	"properties_birefringence" varchar,
  	"properties_specific_gravity" varchar,
  	"properties_luster" varchar,
  	"properties_cleavage" varchar,
  	"properties_fracture" varchar,
  	"properties_pleochroism" varchar,
  	"properties_fluorescence" varchar,
  	"properties_phenomena" varchar,
  	"properties_cite" varchar,
  	"localities_intro" varchar,
  	"price_factors" varchar,
  	"treatments_intro" varchar,
  	"quality" varchar,
  	"quality_cite" varchar,
  	"care" varchar,
  	"care_cite" varchar,
  	"folklore" varchar,
  	"folklore_cite" varchar,
  	"research_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "gem_guides_id" integer;
  ALTER TABLE "marketplace_settings" ADD COLUMN "guide_price_visibility" "enum_marketplace_settings_guide_price_visibility" DEFAULT 'hidden' NOT NULL;
  ALTER TABLE "marketplace_settings" ADD COLUMN "market_data_min_deals" numeric DEFAULT 10 NOT NULL;
  ALTER TABLE "gem_guides_types" ADD CONSTRAINT "gem_guides_types_gem_type_id_gem_types_id_fk" FOREIGN KEY ("gem_type_id") REFERENCES "public"."gem_types"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "gem_guides_types" ADD CONSTRAINT "gem_guides_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gem_guides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gem_guides_localities" ADD CONSTRAINT "gem_guides_localities_origin_id_origins_id_fk" FOREIGN KEY ("origin_id") REFERENCES "public"."origins"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "gem_guides_localities" ADD CONSTRAINT "gem_guides_localities_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gem_guides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gem_guides_prices" ADD CONSTRAINT "gem_guides_prices_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gem_guides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gem_guides_treatments" ADD CONSTRAINT "gem_guides_treatments_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gem_guides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gem_guides_imitations" ADD CONSTRAINT "gem_guides_imitations_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gem_guides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gem_guides_faq" ADD CONSTRAINT "gem_guides_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gem_guides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gem_guides_sources" ADD CONSTRAINT "gem_guides_sources_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."gem_guides"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gem_guides" ADD CONSTRAINT "gem_guides_gem_id_gem_types_id_fk" FOREIGN KEY ("gem_id") REFERENCES "public"."gem_types"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "gem_guides" ADD CONSTRAINT "gem_guides_reviewer_id_users_id_fk" FOREIGN KEY ("reviewer_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "gem_guides_types_order_idx" ON "gem_guides_types" USING btree ("_order");
  CREATE INDEX "gem_guides_types_parent_id_idx" ON "gem_guides_types" USING btree ("_parent_id");
  CREATE INDEX "gem_guides_types_gem_type_idx" ON "gem_guides_types" USING btree ("gem_type_id");
  CREATE INDEX "gem_guides_localities_order_idx" ON "gem_guides_localities" USING btree ("_order");
  CREATE INDEX "gem_guides_localities_parent_id_idx" ON "gem_guides_localities" USING btree ("_parent_id");
  CREATE INDEX "gem_guides_localities_origin_idx" ON "gem_guides_localities" USING btree ("origin_id");
  CREATE INDEX "gem_guides_prices_order_idx" ON "gem_guides_prices" USING btree ("_order");
  CREATE INDEX "gem_guides_prices_parent_id_idx" ON "gem_guides_prices" USING btree ("_parent_id");
  CREATE INDEX "gem_guides_treatments_order_idx" ON "gem_guides_treatments" USING btree ("_order");
  CREATE INDEX "gem_guides_treatments_parent_id_idx" ON "gem_guides_treatments" USING btree ("_parent_id");
  CREATE INDEX "gem_guides_imitations_order_idx" ON "gem_guides_imitations" USING btree ("_order");
  CREATE INDEX "gem_guides_imitations_parent_id_idx" ON "gem_guides_imitations" USING btree ("_parent_id");
  CREATE INDEX "gem_guides_faq_order_idx" ON "gem_guides_faq" USING btree ("_order");
  CREATE INDEX "gem_guides_faq_parent_id_idx" ON "gem_guides_faq" USING btree ("_parent_id");
  CREATE INDEX "gem_guides_sources_order_idx" ON "gem_guides_sources" USING btree ("_order");
  CREATE INDEX "gem_guides_sources_parent_id_idx" ON "gem_guides_sources" USING btree ("_parent_id");
  CREATE INDEX "gem_guides_status_idx" ON "gem_guides" USING btree ("status");
  CREATE UNIQUE INDEX "gem_guides_gem_idx" ON "gem_guides" USING btree ("gem_id");
  CREATE UNIQUE INDEX "gem_guides_slug_idx" ON "gem_guides" USING btree ("slug");
  CREATE INDEX "gem_guides_reviewer_idx" ON "gem_guides" USING btree ("reviewer_id");
  CREATE INDEX "gem_guides_updated_at_idx" ON "gem_guides" USING btree ("updated_at");
  CREATE INDEX "gem_guides_created_at_idx" ON "gem_guides" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_gem_guides_fk" FOREIGN KEY ("gem_guides_id") REFERENCES "public"."gem_guides"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_gem_guides_id_idx" ON "payload_locked_documents_rels" USING btree ("gem_guides_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_gem_guides_fk";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_gem_guides_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN IF EXISTS "gem_guides_id";
  DROP TABLE IF EXISTS "gem_guides_types" CASCADE;
  DROP TABLE IF EXISTS "gem_guides_localities" CASCADE;
  DROP TABLE IF EXISTS "gem_guides_prices" CASCADE;
  DROP TABLE IF EXISTS "gem_guides_treatments" CASCADE;
  DROP TABLE IF EXISTS "gem_guides_imitations" CASCADE;
  DROP TABLE IF EXISTS "gem_guides_faq" CASCADE;
  DROP TABLE IF EXISTS "gem_guides_sources" CASCADE;
  DROP TABLE IF EXISTS "gem_guides" CASCADE;
  ALTER TABLE "marketplace_settings" DROP COLUMN IF EXISTS "guide_price_visibility";
  ALTER TABLE "marketplace_settings" DROP COLUMN IF EXISTS "market_data_min_deals";
  DROP TYPE IF EXISTS "public"."enum_gem_guides_localities_activity";
  DROP TYPE IF EXISTS "public"."enum_gem_guides_prices_tier";
  DROP TYPE IF EXISTS "public"."enum_gem_guides_prices_size_band";
  DROP TYPE IF EXISTS "public"."enum_gem_guides_prices_treatment";
  DROP TYPE IF EXISTS "public"."enum_gem_guides_prices_unit";
  DROP TYPE IF EXISTS "public"."enum_gem_guides_prices_market";
  DROP TYPE IF EXISTS "public"."enum_gem_guides_prices_confidence";
  DROP TYPE IF EXISTS "public"."enum_gem_guides_treatments_prevalence";
  DROP TYPE IF EXISTS "public"."enum_gem_guides_imitations_kind";
  DROP TYPE IF EXISTS "public"."enum_gem_guides_status";
  DROP TYPE IF EXISTS "public"."enum_gem_guides_price_visibility";
  DROP TYPE IF EXISTS "public"."enum_gem_guides_glance_pakistan";
  DROP TYPE IF EXISTS "public"."enum_marketplace_settings_guide_price_visibility";`)
}
