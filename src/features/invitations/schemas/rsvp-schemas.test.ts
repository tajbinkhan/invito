import { describe, expect, it } from "vitest";

import {
	rsvpAnswerSchema,
	rsvpFormSchema,
	toRsvpAnswer
} from "@/features/invitations/schemas/rsvp-schemas";

const messages = { chooseAnswer: "Choose an answer.", partySize: "Choose from 1 to 3 people." };

describe("rsvpAnswerSchema", () => {
	it.each([
		{ attending: true, partySize: 1 },
		{ attending: true, partySize: 50 },
		{ attending: false, partySize: 0 }
	])("should accept %j", answer => {
		expect(rsvpAnswerSchema.safeParse(answer).success).toBe(true);
	});

	it.each([
		{ attending: true, partySize: 0 },
		{ attending: true, partySize: 51 },
		{ attending: true, partySize: 2.5 },
		{ attending: false, partySize: 1 },
		{ attending: "yes", partySize: 1 },
		{}
	])("should reject %j", answer => {
		expect(rsvpAnswerSchema.safeParse(answer).success).toBe(false);
	});
});

describe("rsvpFormSchema", () => {
	const schema = rsvpFormSchema(3, messages);

	it.each([
		{ attending: "yes", partySize: 1 },
		{ attending: "yes", partySize: 3 },
		{ attending: "no", partySize: 1 }
	])("should accept %j for a seat limit of 3", values => {
		expect(schema.safeParse(values).success).toBe(true);
	});

	it("should ask for an answer when none was picked", () => {
		const result = schema.safeParse({ attending: "", partySize: 1 });

		expect(result.error?.issues).toEqual([
			expect.objectContaining({ path: ["attending"], message: "Choose an answer." })
		]);
	});

	it.each([0, 4])(
		"should reject an attending party size of %i for a seat limit of 3",
		partySize => {
			const result = schema.safeParse({ attending: "yes", partySize });

			expect(result.error?.issues).toEqual([
				expect.objectContaining({ path: ["partySize"], message: "Choose from 1 to 3 people." })
			]);
		}
	);
});

describe("toRsvpAnswer", () => {
	it("should send attending with the party size", () => {
		expect(toRsvpAnswer({ attending: "yes", partySize: 2 })).toEqual({
			attending: true,
			partySize: 2
		});
	});

	it("should send not attending with a party size of 0 whatever the stepper showed", () => {
		expect(toRsvpAnswer({ attending: "no", partySize: 2 })).toEqual({
			attending: false,
			partySize: 0
		});
	});
});
