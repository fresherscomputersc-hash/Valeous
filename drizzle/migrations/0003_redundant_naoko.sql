ALTER TABLE "services" ADD COLUMN "default_capacity" integer DEFAULT 5 NOT NULL;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "mrp_paise" bigint;--> statement-breakpoint
ALTER TABLE "services" ADD COLUMN "cancellation_policy_text" text;--> statement-breakpoint
ALTER TABLE "services" ADD CONSTRAINT "services_default_capacity_positive" CHECK ("services"."default_capacity" > 0);--> statement-breakpoint
ALTER TABLE "services" ADD CONSTRAINT "services_mrp_valid" CHECK ("services"."mrp_paise" IS NULL OR "services"."mrp_paise" >= "services"."base_price_paise");