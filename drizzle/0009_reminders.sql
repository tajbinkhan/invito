ALTER TABLE "event" ADD COLUMN "reminder_message" text;--> statement-breakpoint
ALTER TABLE "guest" ADD COLUMN "reminded_at" timestamp with time zone;