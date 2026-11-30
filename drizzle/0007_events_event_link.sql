ALTER TABLE "event" ADD COLUMN "event_link_code" text;--> statement-breakpoint
ALTER TABLE "event" ADD COLUMN "event_link_on" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "event" ADD CONSTRAINT "event_event_link_code_unique" UNIQUE("event_link_code");