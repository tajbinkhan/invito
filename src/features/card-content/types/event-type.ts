export const eventTypes = [
	"wedding",
	"walima",
	"holud",
	"engagement",
	"anniversary",
	"birthday",
	"other"
] as const;

/** The kind of occasion an event is. It sets the default title and wording. */
export type EventType = (typeof eventTypes)[number];

/** Event types whose honorees are a groom and a bride. */
export const coupleEventTypes = ["wedding", "walima", "holud", "engagement"] as const;

export type CoupleEventType = (typeof coupleEventTypes)[number];

export const eventTypeNames: Record<EventType, string> = {
	wedding: "Wedding",
	walima: "Walima",
	holud: "Holud",
	engagement: "Engagement",
	anniversary: "Anniversary",
	birthday: "Birthday",
	other: "Other"
};
