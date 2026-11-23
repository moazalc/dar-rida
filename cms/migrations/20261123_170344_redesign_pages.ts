import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_appointments_status" AS ENUM('new', 'confirmed', 'done', 'cancelled');
  CREATE TYPE "public"."enum_appointments_type" AS ENUM('whatsapp', 'video', 'fitting');
  CREATE TYPE "public"."enum_reviews_status" AS ENUM('pending', 'approved', 'hidden');
  CREATE TYPE "public"."enum_tags_kind" AS ENUM('colour', 'fabric', 'detail', 'occasion');
  CREATE TYPE "public"."enum_discount_codes_markets" AS ENUM('uae', 'libya', 'global');
  CREATE TYPE "public"."enum_discount_codes_kind" AS ENUM('percent', 'fixed');
  ALTER TYPE "public"."enum_orders_locale" ADD VALUE 'fr';
  ALTER TYPE "public"."enum_orders_locale" ADD VALUE 'ru';
  ALTER TYPE "public"."enum_orders_locale" ADD VALUE 'tr';
  ALTER TYPE "public"."enum_orders_locale" ADD VALUE 'de';
  ALTER TYPE "public"."enum_orders_locale" ADD VALUE 'es';
  CREATE TABLE "appointments" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "enum_appointments_status" DEFAULT 'new' NOT NULL,
  	"type" "enum_appointments_type" NOT NULL,
  	"name" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"phone" varchar,
  	"times" varchar NOT NULL,
  	"city" varchar,
  	"note" varchar,
  	"country" varchar,
  	"locale" varchar,
  	"house_note" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "reviews" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"status" "enum_reviews_status" DEFAULT 'pending' NOT NULL,
  	"rating" numeric NOT NULL,
  	"body" varchar NOT NULL,
  	"name" varchar NOT NULL,
  	"country" varchar,
  	"locale" varchar,
  	"photo_id" integer,
  	"design_id" integer NOT NULL,
  	"order_id" integer NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "customers_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"designs_id" integer
  );
  
  CREATE TABLE "tags" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum_tags_kind" NOT NULL,
  	"swatch" varchar,
  	"sort_order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "tags_locales" (
  	"name" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "discount_codes_markets" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum_discount_codes_markets",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "discount_codes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"code" varchar NOT NULL,
  	"active" boolean DEFAULT true,
  	"kind" "enum_discount_codes_kind" DEFAULT 'percent' NOT NULL,
  	"percent" numeric,
  	"amount_aed" numeric,
  	"amount_usd" numeric,
  	"starts_at" timestamp(3) with time zone,
  	"ends_at" timestamp(3) with time zone,
  	"max_uses" numeric,
  	"once_per_customer" boolean DEFAULT false,
  	"uses" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "discount_codes_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"designs_id" integer
  );
  
  ALTER TABLE "orders" ADD COLUMN "discount" numeric DEFAULT 0;
  ALTER TABLE "orders" ADD COLUMN "discount_code" varchar;
  ALTER TABLE "orders" ADD COLUMN "gift" boolean;
  ALTER TABLE "orders" ADD COLUMN "whatsapp_updates" boolean;
  ALTER TABLE "orders" ADD COLUMN "gift_note" varchar;
  ALTER TABLE "orders" ADD COLUMN "review_email_sent_at" timestamp(3) with time zone;
  ALTER TABLE "designs" ADD COLUMN "price_lyd" numeric;
  ALTER TABLE "designs_locales" ADD COLUMN "tagline" varchar;
  ALTER TABLE "designs_rels" ADD COLUMN "tags_id" integer;
  ALTER TABLE "carts_lines" ADD COLUMN "price_seen" numeric;
  ALTER TABLE "carts_lines" ADD COLUMN "currency_seen" varchar;
  ALTER TABLE "carts" ADD COLUMN "discount_code" varchar;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "appointments_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "reviews_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "tags_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "discount_codes_id" integer;
  ALTER TABLE "store_settings" ADD COLUMN "show_lyd" boolean DEFAULT false;
  ALTER TABLE "store_settings" ADD COLUMN "house_whatsapp" varchar;
  ALTER TABLE "store_settings" ADD COLUMN "house_email" varchar;
  ALTER TABLE "store_settings" ADD COLUMN "appointments_video_minutes" numeric;
  ALTER TABLE "store_settings" ADD COLUMN "appointments_home_fee" numeric;
  ALTER TABLE "store_settings_locales" ADD COLUMN "house_reply_time" varchar;
  ALTER TABLE "store_settings_locales" ADD COLUMN "house_hours" varchar;
  ALTER TABLE "store_settings_locales" ADD COLUMN "appointments_home_cities" varchar;
  ALTER TABLE "reviews" ADD CONSTRAINT "reviews_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "reviews" ADD CONSTRAINT "reviews_design_id_designs_id_fk" FOREIGN KEY ("design_id") REFERENCES "public"."designs"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "reviews" ADD CONSTRAINT "reviews_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "customers_rels" ADD CONSTRAINT "customers_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."customers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "customers_rels" ADD CONSTRAINT "customers_rels_designs_fk" FOREIGN KEY ("designs_id") REFERENCES "public"."designs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "tags_locales" ADD CONSTRAINT "tags_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "discount_codes_markets" ADD CONSTRAINT "discount_codes_markets_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."discount_codes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "discount_codes_rels" ADD CONSTRAINT "discount_codes_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."discount_codes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "discount_codes_rels" ADD CONSTRAINT "discount_codes_rels_designs_fk" FOREIGN KEY ("designs_id") REFERENCES "public"."designs"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "appointments_status_idx" ON "appointments" USING btree ("status");
  CREATE INDEX "appointments_updated_at_idx" ON "appointments" USING btree ("updated_at");
  CREATE INDEX "appointments_created_at_idx" ON "appointments" USING btree ("created_at");
  CREATE INDEX "reviews_status_idx" ON "reviews" USING btree ("status");
  CREATE INDEX "reviews_photo_idx" ON "reviews" USING btree ("photo_id");
  CREATE INDEX "reviews_design_idx" ON "reviews" USING btree ("design_id");
  CREATE INDEX "reviews_order_idx" ON "reviews" USING btree ("order_id");
  CREATE INDEX "reviews_updated_at_idx" ON "reviews" USING btree ("updated_at");
  CREATE INDEX "reviews_created_at_idx" ON "reviews" USING btree ("created_at");
  CREATE INDEX "customers_rels_order_idx" ON "customers_rels" USING btree ("order");
  CREATE INDEX "customers_rels_parent_idx" ON "customers_rels" USING btree ("parent_id");
  CREATE INDEX "customers_rels_path_idx" ON "customers_rels" USING btree ("path");
  CREATE INDEX "customers_rels_designs_id_idx" ON "customers_rels" USING btree ("designs_id");
  CREATE INDEX "tags_updated_at_idx" ON "tags" USING btree ("updated_at");
  CREATE INDEX "tags_created_at_idx" ON "tags" USING btree ("created_at");
  CREATE UNIQUE INDEX "tags_locales_locale_parent_id_unique" ON "tags_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "tags_locales_parent_id_idx" ON "tags_locales" USING btree ("_parent_id");
  CREATE INDEX "discount_codes_markets_order_idx" ON "discount_codes_markets" USING btree ("order");
  CREATE INDEX "discount_codes_markets_parent_idx" ON "discount_codes_markets" USING btree ("parent_id");
  CREATE UNIQUE INDEX "discount_codes_code_idx" ON "discount_codes" USING btree ("code");
  CREATE INDEX "discount_codes_updated_at_idx" ON "discount_codes" USING btree ("updated_at");
  CREATE INDEX "discount_codes_created_at_idx" ON "discount_codes" USING btree ("created_at");
  CREATE INDEX "discount_codes_rels_order_idx" ON "discount_codes_rels" USING btree ("order");
  CREATE INDEX "discount_codes_rels_parent_idx" ON "discount_codes_rels" USING btree ("parent_id");
  CREATE INDEX "discount_codes_rels_path_idx" ON "discount_codes_rels" USING btree ("path");
  CREATE INDEX "discount_codes_rels_designs_id_idx" ON "discount_codes_rels" USING btree ("designs_id");
  ALTER TABLE "designs_rels" ADD CONSTRAINT "designs_rels_tags_fk" FOREIGN KEY ("tags_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_appointments_fk" FOREIGN KEY ("appointments_id") REFERENCES "public"."appointments"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_reviews_fk" FOREIGN KEY ("reviews_id") REFERENCES "public"."reviews"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_tags_fk" FOREIGN KEY ("tags_id") REFERENCES "public"."tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_discount_codes_fk" FOREIGN KEY ("discount_codes_id") REFERENCES "public"."discount_codes"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "designs_rels_tags_id_idx" ON "designs_rels" USING btree ("tags_id");
  CREATE INDEX "payload_locked_documents_rels_appointments_id_idx" ON "payload_locked_documents_rels" USING btree ("appointments_id");
  CREATE INDEX "payload_locked_documents_rels_reviews_id_idx" ON "payload_locked_documents_rels" USING btree ("reviews_id");
  CREATE INDEX "payload_locked_documents_rels_tags_id_idx" ON "payload_locked_documents_rels" USING btree ("tags_id");
  CREATE INDEX "payload_locked_documents_rels_discount_codes_id_idx" ON "payload_locked_documents_rels" USING btree ("discount_codes_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "appointments" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "reviews" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "customers_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "tags" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "tags_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "discount_codes_markets" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "discount_codes" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "discount_codes_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "appointments" CASCADE;
  DROP TABLE "reviews" CASCADE;
  DROP TABLE "customers_rels" CASCADE;
  DROP TABLE "tags" CASCADE;
  DROP TABLE "tags_locales" CASCADE;
  DROP TABLE "discount_codes_markets" CASCADE;
  DROP TABLE "discount_codes" CASCADE;
  DROP TABLE "discount_codes_rels" CASCADE;
  ALTER TABLE "designs_rels" DROP CONSTRAINT "designs_rels_tags_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_appointments_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_reviews_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_tags_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_discount_codes_fk";
  
  ALTER TABLE "orders" ALTER COLUMN "locale" SET DATA TYPE text;
  ALTER TABLE "orders" ALTER COLUMN "locale" SET DEFAULT 'en'::text;
  DROP TYPE "public"."enum_orders_locale";
  CREATE TYPE "public"."enum_orders_locale" AS ENUM('en', 'ar');
  ALTER TABLE "orders" ALTER COLUMN "locale" SET DEFAULT 'en'::"public"."enum_orders_locale";
  ALTER TABLE "orders" ALTER COLUMN "locale" SET DATA TYPE "public"."enum_orders_locale" USING "locale"::"public"."enum_orders_locale";
  DROP INDEX "designs_rels_tags_id_idx";
  DROP INDEX "payload_locked_documents_rels_appointments_id_idx";
  DROP INDEX "payload_locked_documents_rels_reviews_id_idx";
  DROP INDEX "payload_locked_documents_rels_tags_id_idx";
  DROP INDEX "payload_locked_documents_rels_discount_codes_id_idx";
  ALTER TABLE "orders" DROP COLUMN "discount";
  ALTER TABLE "orders" DROP COLUMN "discount_code";
  ALTER TABLE "orders" DROP COLUMN "gift";
  ALTER TABLE "orders" DROP COLUMN "whatsapp_updates";
  ALTER TABLE "orders" DROP COLUMN "gift_note";
  ALTER TABLE "orders" DROP COLUMN "review_email_sent_at";
  ALTER TABLE "designs" DROP COLUMN "price_lyd";
  ALTER TABLE "designs_locales" DROP COLUMN "tagline";
  ALTER TABLE "designs_rels" DROP COLUMN "tags_id";
  ALTER TABLE "carts_lines" DROP COLUMN "price_seen";
  ALTER TABLE "carts_lines" DROP COLUMN "currency_seen";
  ALTER TABLE "carts" DROP COLUMN "discount_code";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "appointments_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "reviews_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "tags_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "discount_codes_id";
  ALTER TABLE "store_settings" DROP COLUMN "show_lyd";
  ALTER TABLE "store_settings" DROP COLUMN "house_whatsapp";
  ALTER TABLE "store_settings" DROP COLUMN "house_email";
  ALTER TABLE "store_settings" DROP COLUMN "appointments_video_minutes";
  ALTER TABLE "store_settings" DROP COLUMN "appointments_home_fee";
  ALTER TABLE "store_settings_locales" DROP COLUMN "house_reply_time";
  ALTER TABLE "store_settings_locales" DROP COLUMN "house_hours";
  ALTER TABLE "store_settings_locales" DROP COLUMN "appointments_home_cities";
  DROP TYPE "public"."enum_appointments_status";
  DROP TYPE "public"."enum_appointments_type";
  DROP TYPE "public"."enum_reviews_status";
  DROP TYPE "public"."enum_tags_kind";
  DROP TYPE "public"."enum_discount_codes_markets";
  DROP TYPE "public"."enum_discount_codes_kind";`)
}
