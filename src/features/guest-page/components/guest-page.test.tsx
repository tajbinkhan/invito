import { buildGuestPage } from "../../../../test/factories/guest-page.factory";
import { renderWithProviders, screen, within } from "../../../../test/utils/render";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GuestPage } from "@/features/guest-page/components/guest-page";
import { recordOpenedAction } from "@/features/invitations/actions/invitation-actions";

vi.mock("@/features/invitations/actions/invitation-actions", () => ({
	recordOpenedAction: vi.fn(async () => undefined)
}));

describe("GuestPage", () => {
	beforeEach(() => {
		// Only the clock is fixed; real timers keep user-event working.
		vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-09T04:15:30Z") });
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it("should greet the guest by name in Bengali on a Bengali event", () => {
		renderWithProviders(
			<GuestPage page={buildGuestPage({ guestName: "Rahim Uddin" })} mode="guest" />
		);

		expect(screen.getByText("প্রিয়")).toBeVisible();
		expect(screen.getByText("Rahim Uddin")).toBeVisible();
	});

	it("should show the card in the event's design", () => {
		renderWithProviders(
			<GuestPage page={buildGuestPage({ details: { title: "ওয়ালিমার দাওয়াত" } })} mode="guest" />
		);

		expect(screen.getByRole("article", { name: "ওয়ালিমার দাওয়াত" })).toBeVisible();
	});

	it("should show the date and the time left in Bengali digits in the closed panel", async () => {
		renderWithProviders(<GuestPage page={buildGuestPage()} mode="guest" />);

		const timer = await screen.findByRole("timer");
		expect(timer).toHaveTextContent("৩ দিন ৩ ঘণ্টা ১৪ মিনিট ৩০ সেকেন্ড বাকি");
		expect(screen.getAllByText("১২ ডিসেম্বর ২০২৬, শনিবার").length).toBeGreaterThan(0);
	});

	it("should count down in English on an English event", async () => {
		renderWithProviders(
			<GuestPage
				page={buildGuestPage({ details: { language: "en", title: "Walima" } })}
				mode="guest"
			/>
		);

		expect(await screen.findByRole("timer")).toHaveTextContent(
			"3 days 3 hours 14 minutes 30 seconds to go"
		);
		expect(screen.getByText("Dear")).toBeVisible();
	});

	it("should say the celebration has begun once the event has started", async () => {
		vi.setSystemTime(new Date("2026-12-12T08:00:00Z"));

		renderWithProviders(
			<GuestPage
				page={buildGuestPage({ details: { language: "en", title: "Walima" } })}
				mode="guest"
			/>
		);

		expect(await screen.findByText("The celebration has begun")).toBeVisible();
	});

	it("should link Add to Calendar to the calendar file, and hide it on a preview", async () => {
		const code = "A".repeat(22);
		const guest = renderWithProviders(
			<GuestPage page={buildGuestPage({ code, details: { language: "en" } })} mode="guest" />
		);
		await guest.user.click(screen.getByRole("button", { name: "Show details" }));
		expect(screen.getByRole("link", { name: "Add to Calendar" })).toHaveAttribute(
			"href",
			`/i/${code}/calendar.ics`
		);
		guest.unmount();

		const preview = renderWithProviders(
			<GuestPage page={buildGuestPage({ details: { language: "en" } })} mode="preview" />
		);
		await preview.user.click(screen.getByRole("button", { name: "Show details" }));
		expect(screen.queryByRole("link", { name: "Add to Calendar" })).toBeNull();
	});

	it("should open the details with the time, venue, directions and a call button for each inviter", async () => {
		const { user } = renderWithProviders(
			<GuestPage
				page={buildGuestPage({
					details: {
						language: "en",
						title: "Walima",
						venueName: "Sample Hall",
						address: "12 Example Road, Dhaka",
						mapsUrl: "https://maps.app.goo.gl/abc123",
						inviters: [
							{ name: "Karim Ahmed", relation: "Groom's father", phone: "01700-000000" },
							{ name: "Salma Begum", relation: "", phone: "" }
						]
					}
				})}
				mode="guest"
			/>
		);

		await user.click(screen.getByRole("button", { name: "Show details" }));

		const details = screen.getByRole("tabpanel", { name: "Details" });
		expect(within(details).getByText("Saturday, 12 December 2026")).toBeVisible();
		expect(within(details).getByText("1:30 PM")).toBeVisible();
		expect(within(details).getByText("Sample Hall")).toBeVisible();
		expect(within(details).getByRole("link", { name: "Directions" })).toHaveAttribute(
			"href",
			"https://maps.app.goo.gl/abc123"
		);
		expect(within(details).getByRole("link", { name: "Call Karim Ahmed" })).toHaveAttribute(
			"href",
			"tel:01700000000"
		);
		expect(within(details).getByText("Salma Begum")).toBeVisible();
		expect(within(details).queryByRole("link", { name: "Call Salma Begum" })).toBeNull();
	});

	it("should show the Bengali date and Bengali labels in the details of a Bengali event", async () => {
		const { user } = renderWithProviders(<GuestPage page={buildGuestPage()} mode="guest" />);

		await user.click(screen.getByRole("button", { name: "বিস্তারিত দেখুন" }));

		const details = screen.getByRole("tabpanel", { name: "বিস্তারিত" });
		expect(within(details).getByText("দুপুর ১:৩০ টা · ২৭ অগ্রহায়ণ ১৪৩৩ বঙ্গাব্দ")).toBeVisible();
		expect(within(details).getByRole("link", { name: "দিকনির্দেশনা" })).toBeVisible();
	});

	it("should close the details again", async () => {
		const { user } = renderWithProviders(
			<GuestPage
				page={buildGuestPage({ details: { language: "en", title: "Walima" } })}
				mode="guest"
			/>
		);
		await user.click(screen.getByRole("button", { name: "Show details" }));

		await user.click(screen.getAllByRole("button", { name: "Close" })[0]);

		expect(screen.getByRole("button", { name: "Show details", expanded: false })).toBeVisible();
	});

	it("should label the host's preview", () => {
		renderWithProviders(
			<GuestPage
				page={buildGuestPage({ details: { language: "en", title: "Walima" } })}
				mode="preview"
			/>
		);

		expect(screen.getByText("Preview")).toBeVisible();
	});

	it("should record no opened from the host's preview", () => {
		renderWithProviders(<GuestPage page={buildGuestPage()} mode="preview" />);

		expect(recordOpenedAction).not.toHaveBeenCalled();
	});
});
