import type { RsvpAnswer } from "@/features/invitations/schemas/rsvp-schemas";
import type { RsvpActionResult } from "@/features/invitations/types/rsvp";

/**
 * What the guest page calls to give, change or cancel the guest's RSVP. The
 * guest route passes the RSVP Server Actions bound to the invitation code. A
 * preview passes none, so it can never send an RSVP.
 */
export type RsvpActions = {
	submit: (answer: RsvpAnswer) => Promise<RsvpActionResult>;
	cancel: () => Promise<RsvpActionResult>;
};
