import { buildGuestPage } from "../../../../test/factories/guest-page.factory";
import { setReducedMotion } from "../../../../test/mocks/browser";
import { renderWithProviders, screen, waitFor, within } from "../../../../test/utils/render";
import { describe, expect, it } from "vitest";

import { GuestPageOpening } from "@/features/guest-page/components/guest-page-opening";

const englishWalima = buildGuestPage({
	guestName: "Rahim Uddin",
	details: { language: "en", title: "Walima" }
});

describe("GuestPageOpening", () => {
	it("should greet the guest on an envelope sealed with the Bengali word for invitation", () => {
		renderWithProviders(
			<GuestPageOpening
				page={buildGuestPage({
					guestName: "করিম সাহেব",
					details: {
						honorees: {
							type: "walima",
							groom: { name: "রফিক আহমেদ", parents: "" },
							bride: { name: "সামিয়া ইসলাম", parents: "" }
						}
					}
				})}
			/>
		);

		const envelope = screen.getByRole("region", { name: "আপনার আমন্ত্রণ" });
		expect(within(envelope).getByText("প্রিয়")).toBeVisible();
		expect(within(envelope).getByText("করিম সাহেব")).toBeVisible();
		expect(within(envelope).getByText("আমন্ত্রণ")).toBeVisible();
		expect(within(envelope).queryByText("র · সা")).toBeNull();
		expect(within(envelope).getByText("খুলতে ট্যাপ করুন")).toBeVisible();
		expect(within(envelope).getByRole("button", { name: "আমন্ত্রণ খুলুন" })).toBeEnabled();
		expect(within(envelope).getByRole("button", { name: "এড়িয়ে যান" })).toBeVisible();
	});

	it("should greet no one by name on the envelope when the page has no guest name", () => {
		renderWithProviders(<GuestPageOpening page={{ ...englishWalima, guestName: null }} />);

		const envelope = screen.getByRole("region", { name: "Your invitation" });
		expect(within(envelope).getByText("You're invited")).toBeVisible();
		expect(within(envelope).queryByText("Dear")).toBeNull();
	});

	it("should seal an English event's envelope with the English word", () => {
		renderWithProviders(<GuestPageOpening page={englishWalima} />);

		const envelope = screen.getByRole("region", { name: "Your invitation" });
		expect(within(envelope).getByText("Invite")).toBeVisible();
	});

	it("should keep the panel out of reach while the envelope is sealed", () => {
		renderWithProviders(<GuestPageOpening page={englishWalima} />);

		expect(screen.queryByRole("button", { name: "Show details" })).toBeNull();
	});

	it("should go straight to the card and the panel when the guest skips", async () => {
		const { user } = renderWithProviders(<GuestPageOpening page={englishWalima} />);

		await user.click(screen.getByRole("button", { name: "Skip" }));

		expect(screen.queryByRole("region", { name: "Your invitation" })).toBeNull();
		expect(screen.getByRole("article", { name: "Walima" })).toBeVisible();
		expect(screen.getByRole("button", { name: "Show details" })).toBeVisible();
	});

	it("should land on the card and the panel after the guest taps the envelope", async () => {
		const { user } = renderWithProviders(<GuestPageOpening page={englishWalima} />);

		await user.click(screen.getByRole("button", { name: "Open the invite" }));

		expect(screen.getByRole("button", { name: "Open the invite" })).toBeDisabled();
		await waitFor(
			() => expect(screen.getByRole("button", { name: "Show details" })).toBeVisible(),
			{ timeout: 3000 }
		);
		expect(screen.queryByRole("region", { name: "Your invitation" })).toBeNull();
	});

	it("should open the host's preview with the envelope too, labelled as a preview", async () => {
		const { user } = renderWithProviders(
			<GuestPageOpening page={buildGuestPage({ details: { language: "en" } })} mode="preview" />
		);

		expect(screen.getByRole("region", { name: "Your invitation" })).toBeVisible();
		await user.click(screen.getByRole("button", { name: "Skip" }));

		expect(screen.getByText("Preview")).toBeVisible();
		await user.click(screen.getByRole("button", { name: "RSVP" }));
		const panel = screen.getByRole("tabpanel", { name: "RSVP" });
		expect(within(panel).getByRole("button", { name: "Send answer" })).toBeDisabled();
	});

	it("should show the landed page with no envelope when the guest has reduced motion on", () => {
		setReducedMotion(true);

		renderWithProviders(<GuestPageOpening page={englishWalima} />);

		expect(screen.queryByRole("region", { name: "Your invitation" })).toBeNull();
		expect(screen.getByRole("article", { name: "Walima" })).toBeVisible();
		expect(screen.getByRole("button", { name: "Show details" })).toBeVisible();
	});
});
