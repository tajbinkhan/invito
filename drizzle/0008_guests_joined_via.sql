CREATE TYPE "public"."guest_joined_via" AS ENUM('host', 'event-link');--> statement-breakpoint
ALTER TABLE "guest" ADD COLUMN "joined_via" "guest_joined_via" DEFAULT 'host' NOT NULL;