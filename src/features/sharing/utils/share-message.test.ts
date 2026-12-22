import { describe, expect, it } from "vitest";

import type { EventLanguage } from "@/features/card-content/types/event-language";
import {
	buildEventLinkMessage,
	buildShareMessage,
	defaultReminderTemplate,
	defaultShareTemplate
} from "@/features/sharing/utils/share-message";

const link = "https://invito.test/i/AbCdEfGhIjKlMnOpQrStUv";

describe("buildShareMessage", () => {
	it("should fill the English default with the guest, the event and the link", () => {
		const message = buildShareMessage({
			template: defaultShareTemplate("en"),
			guestName: "Rahim Uddin",
			eventTitle: "Walima Invitation",
			link
		});

		expect(message).toBe(
			`Dear Rahim Uddin,\n\nWalima Invitation\n\nPlease open your personal invitation here:\n${link}`
		);
	});

	it("should fill the Bengali default with the guest, the event and the link", () => {
		const message = buildShareMessage({
			template: defaultShareTemplate("bn"),
			guestName: "রহিম উদ্দিন",
			eventTitle: "ওয়ালিমার দাওয়াত",
			link
		});

		expect(message).toBe(
			`প্রিয় রহিম উদ্দিন,\n\nওয়ালিমার দাওয়াত\n\nআপনার ব্যক্তিগত আমন্ত্রণপত্রটি এখানে দেখুন:\n${link}`
		);
	});

	it.each([
		[
			"en",
			`Dear Rahim Uddin,\n\nWalima\n\nWe haven't had your answer yet. Please let us know here if you can come:\n${link}`
		],
		[
			"bn",
			`প্রিয় Rahim Uddin,\n\nWalima\n\nআপনার উত্তরটি এখনো পাইনি। আসতে পারবেন কি না, অনুগ্রহ করে এখানে জানিয়ে দিন:\n${link}`
		]
	] as const)("should fill the %s default reminder", (language, expected) => {
		const message = buildShareMessage({
			template: defaultReminderTemplate(language),
			guestName: "Rahim Uddin",
			eventTitle: "Walima",
			link
		});

		expect(message).toBe(expected);
	});

	it("should fill every copy of a placeholder in the host's own message", () => {
		const message = buildShareMessage({
			template: "{guest}! {event} for {guest}: {link}",
			guestName: "Selina",
			eventTitle: "Birthday Celebration",
			link
		});

		expect(message).toBe(`Selina! Birthday Celebration for Selina: ${link}`);
	});

	it("should keep placeholder text that is part of a name as it is", () => {
		const message = buildShareMessage({
			template: "Hi {guest}, see {link}",
			guestName: "Karim {link} $& Mia",
			eventTitle: "Engagement",
			link
		});

		expect(message).toBe(`Hi Karim {link} $& Mia, see ${link}`);
	});

	it("should add the link on its own line when the message has no {link}", () => {
		const message = buildShareMessage({
			template: "Dear {guest}, come to {event}.",
			guestName: "Selina",
			eventTitle: "Holud",
			link
		});

		expect(message).toBe(`Dear Selina, come to Holud.\n${link}`);
	});

	it("should leave unknown braces alone", () => {
		const message = buildShareMessage({
			template: "{name} {Guest} {link}",
			guestName: "Selina",
			eventTitle: "Holud",
			link
		});

		expect(message).toBe(`{name} {Guest} ${link}`);
	});
});

const eventLink = "https://invito.test/e/AbCdEfGhIjKlMnOpQrStUv";

/** Share settings with the host's own message, as getShareSettings returns them. */
function ownMessage(template: string, language: EventLanguage = "en") {
	return { template, isDefault: false, language, eventTitle: "Holud" };
}

describe("buildEventLinkMessage", () => {
	it("should drop the greeting line and the blank line after it when the host's message greets {guest}", () => {
		const message = buildEventLinkMessage(
			{
				...ownMessage("Dear {guest},\n\nYou are invited to {event}.\n{link}"),
				eventTitle: "Walima"
			},
			eventLink
		);

		expect(message).toBe(`You are invited to Walima.\n${eventLink}`);
	});

	it.each([
		["Hi {guest}! Come to {event}: {link}", `Hi! Come to Holud: ${eventLink}`],
		["Join us, {guest}, at {event}. {link}", `Join us, at Holud. ${eventLink}`],
		["Come to {event}, {guest}! {link}", `Come to Holud! ${eventLink}`],
		["{guest}, you are invited to {event}. {link}", `you are invited to Holud. ${eventLink}`],
		["Dear {guest}, you're invited to {event}. {link}", `You're invited to Holud. ${eventLink}`],
		["প্রিয় {guest}, {event} অনুষ্ঠানে আসুন। {link}", `Holud অনুষ্ঠানে আসুন। ${eventLink}`]
	])(
		"should take {guest} out of the sentence when the host's message is %j",
		(template, expected) => {
			const message = buildEventLinkMessage(ownMessage(template), eventLink);

			expect(message).toBe(expected);
		}
	);

	it("should keep the host's message as written when it has no {guest}", () => {
		const message = buildEventLinkMessage(
			ownMessage("Everyone is welcome at {event}!\n\n{link}", "bn"),
			eventLink
		);

		expect(message).toBe(`Everyone is welcome at Holud!\n\n${eventLink}`);
	});

	it.each([
		[
			"en",
			"Walima Invitation",
			`You're invited!\n\nWalima Invitation\n\nPlease open the invitation here:\n${eventLink}`
		],
		[
			"bn",
			"ওয়ালিমার দাওয়াত",
			`আপনাকে সাদর আমন্ত্রণ।\n\nওয়ালিমার দাওয়াত\n\nআমন্ত্রণপত্রটি এখানে দেখুন:\n${eventLink}`
		]
	] as const)(
		"should use the %s default that names no one when the host has not written a message",
		(language, eventTitle, expected) => {
			const message = buildEventLinkMessage(
				{ template: defaultShareTemplate(language), isDefault: true, language, eventTitle },
				eventLink
			);

			expect(message).toBe(expected);
		}
	);

	it.each(["", "   ", "\n\t \n"])(
		"should use the default that names no one when the host's message is %j",
		template => {
			const message = buildEventLinkMessage(ownMessage(template), eventLink);

			expect(message).toBe(
				`You're invited!\n\nHolud\n\nPlease open the invitation here:\n${eventLink}`
			);
		}
	);
});
