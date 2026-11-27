CREATE TABLE "rsvp" (
	"guest_id" uuid PRIMARY KEY NOT NULL,
	"attending" boolean NOT NULL,
	"party_size" integer NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	CONSTRAINT "rsvp_party_size_check" CHECK (("rsvp"."attending" and "rsvp"."party_size" >= 1) or (not "rsvp"."attending" and "rsvp"."party_size" = 0))
);
--> statement-breakpoint
ALTER TABLE "rsvp" ADD CONSTRAINT "rsvp_guest_id_guest_id_fk" FOREIGN KEY ("guest_id") REFERENCES "public"."guest"("id") ON DELETE cascade ON UPDATE no action;