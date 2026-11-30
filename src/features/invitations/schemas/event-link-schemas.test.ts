import { describe, expect, it } from "vitest";

import {
	eventLinkJoinFormSchema,
	eventLinkJoinSchema,
	toEventLinkJoin
} from "@/features/invitations/schemas/event-link-schemas";

const messages = {
	name: "Enter your name.",
	nameTooLong: "Use at most 100 characters.",
	phone: "Enter a valid phone number.",
	chooseAnswer: "Choose an answer.",
	partySize: "Choose from 1 to 3 people."
};

const valid = { name: "Karim Ahmed", phone: "", attending: "yes", partySize: 2 } as const;

describe("eventLinkJoinFormSchema", () => {
	const schema = eventLinkJoinFormSchema(3, messages);

	it.each([
		valid,
		{ ...valid, phone: "+880 1711-000000" },
		{ ...valid, attending: "no", partySize: 1 },
		{ ...valid, partySize: 1 },
		{ ...valid, partySize: 3 },
		{ ...valid, name: "x".repeat(100) }
	])("should accept %j for a seat limit of 3", values => {
		expect(schema.safeParse(values).success).toBe(true);
	});

	it("should trim the name and phone", () => {
		const result = schema.safeParse({ ...valid, name: "  Karim  ", phone: " 01711000000 " });

		expect(result.data).toMatchObject({ name: "Karim", phone: "01711000000" });
	});

	it.each(["", "   "])("should ask for a name when it is %j", name => {
		const result = schema.safeParse({ ...valid, name });

		expect(result.error?.issues).toEqual([
			expect.objectContaining({ path: ["name"], message: "Enter your name." })
		]);
	});

	it("should reject a name over 100 characters", () => {
		const result = schema.safeParse({ ...valid, name: "x".repeat(101) });

		expect(result.error?.issues).toEqual([
			expect.objectContaining({ path: ["name"], message: "Use at most 100 characters." })
		]);
	});

	it.each(["abc", "12345", "1".repeat(21)])("should reject the phone number %j", phone => {
		const result = schema.safeParse({ ...valid, phone });

		expect(result.error?.issues).toEqual([
			expect.objectContaining({ path: ["phone"], message: "Enter a valid phone number." })
		]);
	});

	it("should ask for an answer when none was picked", () => {
		const result = schema.safeParse({ ...valid, attending: "" });

		expect(result.error?.issues).toEqual([
			expect.objectContaining({ path: ["attending"], message: "Choose an answer." })
		]);
	});

	it.each([0, 4])(
		"should reject an attending party size of %i for a seat limit of 3",
		partySize => {
			const result = schema.safeParse({ ...valid, partySize });

			expect(result.error?.issues).toEqual([
				expect.objectContaining({ path: ["partySize"], message: "Choose from 1 to 3 people." })
			]);
		}
	);

	it.each([{}, { ...valid, name: 5 }, { ...valid, attending: true }, null])(
		"should reject the malformed input %j",
		values => {
			expect(schema.safeParse(values).success).toBe(false);
		}
	);
});

describe("eventLinkJoinSchema", () => {
	it("should accept a party size up to the largest seat limit, for the module to check", () => {
		expect(eventLinkJoinSchema.safeParse({ ...valid, partySize: 50 }).success).toBe(true);
		expect(eventLinkJoinSchema.safeParse({ ...valid, partySize: 51 }).success).toBe(false);
	});
});

describe("toEventLinkJoin", () => {
	it("should send the name, the phone and attending with the party size", () => {
		expect(toEventLinkJoin({ ...valid, phone: "01711000000" })).toEqual({
			name: "Karim Ahmed",
			phone: "01711000000",
			answer: { attending: true, partySize: 2 }
		});
	});

	it("should send no phone when none was given, and not attending with a party size of 0", () => {
		expect(toEventLinkJoin({ ...valid, attending: "no" })).toEqual({
			name: "Karim Ahmed",
			phone: null,
			answer: { attending: false, partySize: 0 }
		});
	});
});
