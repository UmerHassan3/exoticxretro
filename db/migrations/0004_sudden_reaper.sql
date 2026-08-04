CREATE TYPE "public"."phone_number_status" AS ENUM('unlinked', 'linked');--> statement-breakpoint
CREATE TABLE "phone_numbers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"number" text NOT NULL,
	"access_link" text NOT NULL,
	"expiry_date" timestamp with time zone,
	"status" "phone_number_status" DEFAULT 'unlinked' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
