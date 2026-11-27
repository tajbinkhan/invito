import type { CoupleEventType, EventType } from "@/features/card-content/types/event-type";
import type { Honorees } from "@/features/invitations/schemas/event-schemas";

/** Which honorees an event has. A couple is a groom and a bride; the others are an anniversary pair, one person, or none. */
export type HonoreeShape = "couple" | "anniversary" | "birthday" | "none";

// The one place that groups event types by their honorees.
const honoreeShapes = {
	wedding: "couple",
	walima: "couple",
	holud: "couple",
	engagement: "couple",
	anniversary: "anniversary",
	birthday: "birthday",
	other: "none"
} as const satisfies Record<EventType, HonoreeShape>;

export function honoreeShape(eventType: EventType): HonoreeShape {
	return honoreeShapes[eventType];
}

function isCoupleEventType(eventType: EventType): eventType is CoupleEventType {
	return honoreeShapes[eventType] === "couple";
}

type ShapeHandlers<Result> = {
	couple: (eventType: CoupleEventType) => Result;
	anniversary: () => Result;
	birthday: () => Result;
	none: () => Result;
};

/** Calls the handler for the event type's honoree shape. */
export function forHonoreeShape<Result>(
	eventType: EventType,
	handlers: ShapeHandlers<Result>
): Result {
	if (isCoupleEventType(eventType)) return handlers.couple(eventType);
	return handlers[honoreeShapes[eventType]]();
}

type CoupleHonorees = Extract<Honorees, { type: CoupleEventType }>;

type HonoreeHandlers<Result> = {
	couple: (honorees: CoupleHonorees) => Result;
	anniversary: (honorees: Extract<Honorees, { type: "anniversary" }>) => Result;
	birthday: (honorees: Extract<Honorees, { type: "birthday" }>) => Result;
	none: (honorees: Extract<Honorees, { type: "other" }>) => Result;
};

function isCoupleHonorees(honorees: Honorees): honorees is CoupleHonorees {
	return isCoupleEventType(honorees.type);
}

/** Calls the handler for the honorees' shape with the honorees, narrowed to that shape. */
export function matchHonorees<Result>(
	honorees: Honorees,
	handlers: HonoreeHandlers<Result>
): Result {
	if (isCoupleHonorees(honorees)) return handlers.couple(honorees);
	switch (honorees.type) {
		case "anniversary":
			return handlers.anniversary(honorees);
		case "birthday":
			return handlers.birthday(honorees);
		case "other":
			return handlers.none(honorees);
	}
}
