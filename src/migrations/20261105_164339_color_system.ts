import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Update 02+03 C: color families and shades, and the detailed color fields on stones.
// Only adds: the old single color column stays until its values are confirmed moved.
export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_stones_phenomena" AS ENUM('star', 'cats-eye', 'play-of-color', 'adularescence', 'aventurescence', 'labradorescence', 'schiller', 'iridescence', 'opalescence');
  CREATE TYPE "public"."enum_stones_secondary_hue" AS ENUM('reddish', 'pinkish', 'orangy', 'yellowish', 'greenish', 'bluish', 'violetish', 'purplish', 'brownish', 'grayish');
  CREATE TYPE "public"."enum_stones_tone" AS ENUM('light', 'medium', 'dark');
  CREATE TYPE "public"."enum_stones_saturation" AS ENUM('soft', 'moderate', 'vivid');
  CREATE TYPE "public"."enum_stones_distribution" AS ENUM('even', 'zoned', 'bi-color', 'parti');
  CREATE TABLE "stones_phenomena" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_stones_phenomena",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "gem_types_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"color_families_id" integer
  );
  
  CREATE TABLE "color_families" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar NOT NULL,
  	"hex" varchar DEFAULT '#A9A9B4' NOT NULL,
  	"hex2" varchar,
  	"description" varchar,
  	"spectrum" boolean DEFAULT false,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "color_shades" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"generate_slug" boolean DEFAULT true,
  	"slug" varchar NOT NULL,
  	"family_id" integer NOT NULL,
  	"hex" varchar DEFAULT '#A9A9B4' NOT NULL,
  	"hex2" varchar,
  	"description" varchar,
  	"lab_only" boolean DEFAULT false,
  	"lab_definition" varchar,
  	"order" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "color_shades_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "color_shades_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"gem_types_id" integer
  );
  
  ALTER TABLE "stones" ADD COLUMN "family_id" integer;
  ALTER TABLE "stones" ADD COLUMN "shade_id" integer;
  ALTER TABLE "stones" ADD COLUMN "lab_color_stated" boolean DEFAULT false;
  ALTER TABLE "stones" ADD COLUMN "secondary_hue" "enum_stones_secondary_hue";
  ALTER TABLE "stones" ADD COLUMN "tone" "enum_stones_tone";
  ALTER TABLE "stones" ADD COLUMN "saturation" "enum_stones_saturation";
  ALTER TABLE "stones" ADD COLUMN "distribution" "enum_stones_distribution";
  ALTER TABLE "stones" ADD COLUMN "color_change_daylight" varchar;
  ALTER TABLE "stones" ADD COLUMN "color_change_incandescent" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "color_families_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "color_shades_id" integer;
  ALTER TABLE "stones_phenomena" ADD CONSTRAINT "stones_phenomena_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."stones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gem_types_rels" ADD CONSTRAINT "gem_types_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."gem_types"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "gem_types_rels" ADD CONSTRAINT "gem_types_rels_color_families_fk" FOREIGN KEY ("color_families_id") REFERENCES "public"."color_families"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "color_shades" ADD CONSTRAINT "color_shades_family_id_color_families_id_fk" FOREIGN KEY ("family_id") REFERENCES "public"."color_families"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "color_shades_texts" ADD CONSTRAINT "color_shades_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."color_shades"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "color_shades_rels" ADD CONSTRAINT "color_shades_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."color_shades"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "color_shades_rels" ADD CONSTRAINT "color_shades_rels_gem_types_fk" FOREIGN KEY ("gem_types_id") REFERENCES "public"."gem_types"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "stones_phenomena_order_idx" ON "stones_phenomena" USING btree ("order");
  CREATE INDEX "stones_phenomena_parent_idx" ON "stones_phenomena" USING btree ("parent_id");
  CREATE INDEX "gem_types_rels_order_idx" ON "gem_types_rels" USING btree ("order");
  CREATE INDEX "gem_types_rels_parent_idx" ON "gem_types_rels" USING btree ("parent_id");
  CREATE INDEX "gem_types_rels_path_idx" ON "gem_types_rels" USING btree ("path");
  CREATE INDEX "gem_types_rels_color_families_id_idx" ON "gem_types_rels" USING btree ("color_families_id");
  CREATE UNIQUE INDEX "color_families_slug_idx" ON "color_families" USING btree ("slug");
  CREATE INDEX "color_families_updated_at_idx" ON "color_families" USING btree ("updated_at");
  CREATE INDEX "color_families_created_at_idx" ON "color_families" USING btree ("created_at");
  CREATE UNIQUE INDEX "color_shades_slug_idx" ON "color_shades" USING btree ("slug");
  CREATE INDEX "color_shades_family_idx" ON "color_shades" USING btree ("family_id");
  CREATE INDEX "color_shades_updated_at_idx" ON "color_shades" USING btree ("updated_at");
  CREATE INDEX "color_shades_created_at_idx" ON "color_shades" USING btree ("created_at");
  CREATE INDEX "color_shades_texts_order_parent" ON "color_shades_texts" USING btree ("order","parent_id");
  CREATE INDEX "color_shades_rels_order_idx" ON "color_shades_rels" USING btree ("order");
  CREATE INDEX "color_shades_rels_parent_idx" ON "color_shades_rels" USING btree ("parent_id");
  CREATE INDEX "color_shades_rels_path_idx" ON "color_shades_rels" USING btree ("path");
  CREATE INDEX "color_shades_rels_gem_types_id_idx" ON "color_shades_rels" USING btree ("gem_types_id");
  ALTER TABLE "stones" ADD CONSTRAINT "stones_family_id_color_families_id_fk" FOREIGN KEY ("family_id") REFERENCES "public"."color_families"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "stones" ADD CONSTRAINT "stones_shade_id_color_shades_id_fk" FOREIGN KEY ("shade_id") REFERENCES "public"."color_shades"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_color_families_fk" FOREIGN KEY ("color_families_id") REFERENCES "public"."color_families"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_color_shades_fk" FOREIGN KEY ("color_shades_id") REFERENCES "public"."color_shades"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "stones_family_idx" ON "stones" USING btree ("family_id");
  CREATE INDEX "stones_shade_idx" ON "stones" USING btree ("shade_id");
  CREATE INDEX "stones_tone_idx" ON "stones" USING btree ("tone");
  CREATE INDEX "stones_saturation_idx" ON "stones" USING btree ("saturation");
  CREATE INDEX "payload_locked_documents_rels_color_families_id_idx" ON "payload_locked_documents_rels" USING btree ("color_families_id");
  CREATE INDEX "payload_locked_documents_rels_color_shades_id_idx" ON "payload_locked_documents_rels" USING btree ("color_shades_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "stones_phenomena" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "gem_types_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "color_families" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "color_shades" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "color_shades_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "color_shades_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "stones_phenomena" CASCADE;
  DROP TABLE "gem_types_rels" CASCADE;
  DROP TABLE "color_families" CASCADE;
  DROP TABLE "color_shades" CASCADE;
  DROP TABLE "color_shades_texts" CASCADE;
  DROP TABLE "color_shades_rels" CASCADE;
  ALTER TABLE "stones" DROP CONSTRAINT IF EXISTS "stones_family_id_color_families_id_fk";
  
  ALTER TABLE "stones" DROP CONSTRAINT IF EXISTS "stones_shade_id_color_shades_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_color_families_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_color_shades_fk";
  
  DROP INDEX IF EXISTS "stones_family_idx";
  DROP INDEX IF EXISTS "stones_shade_idx";
  DROP INDEX IF EXISTS "stones_tone_idx";
  DROP INDEX IF EXISTS "stones_saturation_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_color_families_id_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_color_shades_id_idx";
  ALTER TABLE "stones" DROP COLUMN "family_id";
  ALTER TABLE "stones" DROP COLUMN "shade_id";
  ALTER TABLE "stones" DROP COLUMN "lab_color_stated";
  ALTER TABLE "stones" DROP COLUMN "secondary_hue";
  ALTER TABLE "stones" DROP COLUMN "tone";
  ALTER TABLE "stones" DROP COLUMN "saturation";
  ALTER TABLE "stones" DROP COLUMN "distribution";
  ALTER TABLE "stones" DROP COLUMN "color_change_daylight";
  ALTER TABLE "stones" DROP COLUMN "color_change_incandescent";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "color_families_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "color_shades_id";
  DROP TYPE "public"."enum_stones_phenomena";
  DROP TYPE "public"."enum_stones_secondary_hue";
  DROP TYPE "public"."enum_stones_tone";
  DROP TYPE "public"."enum_stones_saturation";
  DROP TYPE "public"."enum_stones_distribution";`)
}
