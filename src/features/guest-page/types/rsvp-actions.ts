import type { EventLinkJoinFormValues } from "@/features/invitations/schemas/event-link-schemas";
import type { RsvpAnswer } from "@/features/invitations/schemas/rsvp-schemas";
import type { JoinEventLinkActionResult } from "@/features/invitations/types/event-link";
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

/**
 * What the event link page calls to add the visitor to the guest list with
 * their RSVP. It is the join Server Action bound to the event link's code. A
 * preview passes none, so it can never add a guest.
 */
export type EventLinkJoinAction = (
	values: EventLinkJoinFormValues
) => Promise<JoinEventLinkActionResult>;
