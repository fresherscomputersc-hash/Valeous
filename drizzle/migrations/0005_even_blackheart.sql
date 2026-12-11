CREATE TABLE "store_webhook_logs" (
	"id" uuid PRIMARY KEY NOT NULL,
	"business_id" uuid NOT NULL,
	"provider" text DEFAULT 'custom' NOT NULL,
	"order_reference" text,
	"promo_code" text,
	"signature_valid" boolean NOT NULL,
	"status" text NOT NULL,
	"http_status" integer NOT NULL,
	"error_message" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "store_webhook_logs" ADD CONSTRAINT "store_webhook_logs_business_id_business_profiles_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."business_profiles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "store_webhook_logs_biz_idx" ON "store_webhook_logs" USING btree ("business_id","created_at");