CREATE TYPE "public"."event_language" AS ENUM('bn', 'en');--> statement-breakpoint
CREATE TYPE "public"."event_status" AS ENUM('draft', 'published');--> statement-breakpoint
CREATE TYPE "public"."event_type" AS ENUM('wedding', 'walima', 'holud', 'engagement', 'anniversary', 'birthday', 'other');--> statement-breakpoint
CREATE TABLE "event" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"host_id" text NOT NULL,
	"type" "event_type" NOT NULL,
	"language" "event_language" NOT NULL,
	"design_id" text NOT NULL,
	"status" "event_status" DEFAULT 'draft' NOT NULL,
	"title" text NOT NULL,
	"greeting" text NOT NULL,
	"honorees" jsonb NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"time_zone" text NOT NULL,
	"venue_name" text NOT NULL,
	"address" text NOT NULL,
	"maps_url" text,
	"bengali_date_override" text,
	"note" text,
	"bismillah" boolean NOT NULL,
	"rsvp_deadline" timestamp with time zone,
	"default_seat_limit" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inviter" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"event_id" uuid NOT NULL,
	"name" text NOT NULL,
	"relation" text,
	"phone" text,
	"position" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "event" ADD CONSTRAINT "event_host_id_user_id_fk" FOREIGN KEY ("host_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inviter" ADD CONSTRAINT "inviter_event_id_event_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."event"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "event_host_id_idx" ON "event" USING btree ("host_id");--> statement-breakpoint
CREATE INDEX "inviter_event_id_idx" ON "inviter" USING btree ("event_id");