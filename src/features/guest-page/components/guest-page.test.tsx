import { buildGuestPage } from "../../../../test/factories/guest-page.factory";
import { routerMock } from "../../../../test/mocks/next-navigation";
import { renderWithProviders, screen, within } from "../../../../test/utils/render";
import type { UserEvent } from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GuestPage } from "@/features/guest-page/components/guest-page";
import type { EventLinkJoinAction, RsvpActions } from "@/features/guest-page/types/rsvp-actions";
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

	it.each([
		{ language: "bn", greeting: "আপনাকে সাদর আমন্ত্রণ", dear: "প্রিয়" },
		{ language: "en", greeting: "You're invited", dear: "Dear" }
	] as const)(
		"should greet no one by name in $language when the page has no guest name",
		({ language, greeting, dear }) => {
			renderWithProviders(
				<GuestPage page={buildGuestPage({ guestName: null, details: { language } })} mode="guest" />
			);

			expect(screen.getByText(greeting)).toBeVisible();
			expect(screen.queryByText(dear)).toBeNull();
		}
	);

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

	it("should link Add to Calendar to the calendar file, and turn it off on a preview", async () => {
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
		expect(screen.getByRole("button", { name: "Add to Calendar" })).toBeDisabled();
		expect(screen.getByText("The calendar file is not available in a preview.")).toBeVisible();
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

	it("should close the details again when the guest presses Escape", async () => {
		const { user } = renderWithProviders(
			<GuestPage
				page={buildGuestPage({ details: { language: "en", title: "Walima" } })}
				mode="guest"
			/>
		);
		await user.click(screen.getByRole("button", { name: "Show details" }));

		await user.keyboard("{Escape}");

		expect(screen.getByRole("button", { name: "Show details", expanded: false })).toBeVisible();
	});

	it("should show no close button in the open details", async () => {
		const { user } = renderWithProviders(
			<GuestPage
				page={buildGuestPage({ details: { language: "en", title: "Walima" } })}
				mode="guest"
			/>
		);

		await user.click(screen.getByRole("button", { name: "Show details" }));

		expect(screen.getByRole("tab", { name: "Details" })).toBeVisible();
		expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
	});

	it("should give the page a heading for screen readers", () => {
		renderWithProviders(
			<GuestPage
				page={buildGuestPage({ details: { language: "en", title: "Walima" } })}
				mode="guest"
			/>
		);

		expect(
			screen.getByRole("heading", { level: 1, name: "Your invitation: Walima" })
		).toBeInTheDocument();
	});

	it("should hide the closed bar's buttons while the details are open", async () => {
		const { user } = renderWithProviders(
			<GuestPage
				page={buildGuestPage({ details: { language: "en", title: "Walima" } })}
				mode="guest"
			/>
		);

		await user.click(screen.getByRole("button", { name: "Show details" }));

		expect(screen.queryByRole("button", { name: "Show details" })).toBeNull();
		expect(screen.getByRole("tab", { name: "Details" })).toBeVisible();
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

describe("GuestPage RSVP", () => {
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-01T10:00:00Z") });
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	const english = { language: "en", title: "Walima" } as const;

	/** RSVP actions that save whatever they are given, as the server would. */
	function savingActions() {
		return {
			submit: vi.fn<RsvpActions["submit"]>(async answer => ({ status: "saved", rsvp: answer })),
			cancel: vi.fn<RsvpActions["cancel"]>(async () => ({ status: "saved", rsvp: null }))
		};
	}

	async function openRsvp(user: UserEvent) {
		await user.click(screen.getByRole("button", { name: "RSVP" }));
		return screen.getByRole("tabpanel", { name: "RSVP" });
	}

	it("should ask whether the guest is coming, with the deadline, when they have not answered", async () => {
		const { user } = renderWithProviders(
			<GuestPage
				page={buildGuestPage({
					details: { ...english, rsvpDeadline: "2026-12-10T21:00" },
					seatLimit: 3
				})}
				mode="guest"
				rsvpActions={savingActions()}
			/>
		);

		const panel = await openRsvp(user);

		expect(within(panel).getByRole("radiogroup", { name: "Will you come?" })).toBeVisible();
		expect(within(panel).getByRole("radio", { name: "Yes, I'll come" })).not.toBeChecked();
		expect(within(panel).getByRole("radio", { name: "Sorry, I can't come" })).not.toBeChecked();
		expect(within(panel).queryByLabelText("How many people, you included?")).toBeNull();
		expect(
			within(panel).getByText("Please answer by Thursday, 10 December 2026, 9:00 PM.")
		).toBeVisible();
	});

	it("should ask the guest to choose when they send without an answer", async () => {
		const actions = savingActions();
		const { user } = renderWithProviders(
			<GuestPage page={buildGuestPage({ details: english })} mode="guest" rsvpActions={actions} />
		);
		const panel = await openRsvp(user);

		await user.click(within(panel).getByRole("button", { name: "Send answer" }));

		expect(await within(panel).findByText("Choose an answer.")).toBeVisible();
		expect(actions.submit).not.toHaveBeenCalled();
	});

	it("should send not coming with a party size of 0 and confirm it", async () => {
		const actions = savingActions();
		const { user } = renderWithProviders(
			<GuestPage page={buildGuestPage({ details: english })} mode="guest" rsvpActions={actions} />
		);
		const panel = await openRsvp(user);

		await user.click(within(panel).getByRole("radio", { name: "Sorry, I can't come" }));
		expect(within(panel).queryByLabelText("How many people, you included?")).toBeNull();
		await user.click(within(panel).getByRole("button", { name: "Send answer" }));

		expect(actions.submit).toHaveBeenCalledWith({ attending: false, partySize: 0 });
		expect(await within(panel).findByText("Thank you! We have your answer.")).toBeVisible();
		expect(within(panel).getByText("Not coming")).toBeVisible();
	});

	it("should let an attending guest step the party size from 1 up to their seat limit", async () => {
		const actions = savingActions();
		const { user } = renderWithProviders(
			<GuestPage
				page={buildGuestPage({ details: english, seatLimit: 3 })}
				mode="guest"
				rsvpActions={actions}
			/>
		);
		const panel = await openRsvp(user);

		await user.click(within(panel).getByRole("radio", { name: "Yes, I'll come" }));
		const partySize = within(panel).getByLabelText("How many people, you included?");
		expect(partySize).toHaveTextContent("1");
		expect(within(panel).getByRole("button", { name: "One fewer" })).toBeDisabled();
		expect(within(panel).getByText("You can bring up to 3 people, you included.")).toBeVisible();

		await user.click(within(panel).getByRole("button", { name: "One more" }));
		await user.click(within(panel).getByRole("button", { name: "One more" }));

		expect(partySize).toHaveTextContent("3");
		expect(within(panel).getByRole("button", { name: "One more" })).toBeDisabled();
		await user.click(within(panel).getByRole("button", { name: "Send answer" }));
		expect(actions.submit).toHaveBeenCalledWith({ attending: true, partySize: 3 });
		expect(await within(panel).findByText("Coming, 3 people")).toBeVisible();
	});

	it("should show the answer in Bengali digits in the closed panel after sending it", async () => {
		const { user } = renderWithProviders(
			<GuestPage page={buildGuestPage()} mode="guest" rsvpActions={savingActions()} />
		);
		await user.click(screen.getByRole("button", { name: "উপস্থিতি জানান" }));
		const panel = screen.getByRole("tabpanel", { name: "উপস্থিতি" });

		await user.click(within(panel).getByRole("radio", { name: "হ্যাঁ, আসছি" }));
		await user.click(within(panel).getByRole("button", { name: "একজন বেশি" }));
		await user.click(within(panel).getByRole("button", { name: "উত্তর পাঠান" }));
		await within(panel).findByText("ধন্যবাদ! আপনার উত্তর পেয়েছি।");
		await user.keyboard("{Escape}");

		expect(screen.getByRole("button", { name: /✓ ২ জন/ })).toBeVisible();
	});

	it("should show an earlier answer and let the guest change it", async () => {
		const { user } = renderWithProviders(
			<GuestPage
				page={buildGuestPage({
					details: english,
					seatLimit: 3,
					rsvp: { attending: true, partySize: 2 }
				})}
				mode="guest"
				rsvpActions={savingActions()}
			/>
		);

		await user.click(screen.getByRole("button", { name: /✓ 2 people/ }));
		const panel = screen.getByRole("tabpanel", { name: "RSVP" });
		expect(within(panel).getByText("Coming, 2 people")).toBeVisible();

		await user.click(within(panel).getByRole("button", { name: "Change answer" }));

		expect(within(panel).getByRole("radio", { name: "Yes, I'll come" })).toBeChecked();
		expect(within(panel).getByLabelText("How many people, you included?")).toHaveTextContent("2");
	});

	it("should cancel the answer and ask again", async () => {
		const actions = savingActions();
		const { user } = renderWithProviders(
			<GuestPage
				page={buildGuestPage({ details: english, rsvp: { attending: false, partySize: 0 } })}
				mode="guest"
				rsvpActions={actions}
			/>
		);
		await user.click(screen.getByRole("button", { name: /✕ Not coming/ }));
		const panel = screen.getByRole("tabpanel", { name: "RSVP" });

		await user.click(within(panel).getByRole("button", { name: "Cancel answer" }));
		expect(actions.cancel).not.toHaveBeenCalled();
		await user.click(within(panel).getByRole("button", { name: "Yes, cancel it" }));

		expect(actions.cancel).toHaveBeenCalledOnce();
		expect(await within(panel).findByText("Your answer was cancelled.")).toBeVisible();
		expect(within(panel).getByRole("radio", { name: "Sorry, I can't come" })).not.toBeChecked();
		// The closed bar is hidden while the panel is open; it asks to RSVP again.
		expect(screen.getByRole("button", { name: "RSVP", hidden: true })).toBeInTheDocument();
	});

	it("should keep the answer when the guest backs out of cancelling it", async () => {
		const actions = savingActions();
		const { user } = renderWithProviders(
			<GuestPage
				page={buildGuestPage({ details: english, rsvp: { attending: false, partySize: 0 } })}
				mode="guest"
				rsvpActions={actions}
			/>
		);
		await user.click(screen.getByRole("button", { name: /✕ Not coming/ }));
		const panel = screen.getByRole("tabpanel", { name: "RSVP" });

		await user.click(within(panel).getByRole("button", { name: "Cancel answer" }));
		expect(within(panel).getByText("Cancel your answer?")).toBeVisible();
		await user.click(within(panel).getByRole("button", { name: "Keep my answer" }));

		expect(actions.cancel).not.toHaveBeenCalled();
		expect(within(panel).getByRole("button", { name: "Change answer" })).toBeVisible();
	});

	it("should tell a guest who never answered how to reach the hosts once RSVPs close", async () => {
		const { user } = renderWithProviders(
			<GuestPage
				page={buildGuestPage({ details: english, rsvp: null, rsvpClosed: true })}
				mode="guest"
				rsvpActions={savingActions()}
			/>
		);

		await user.click(screen.getByRole("button", { name: "RSVPs closed" }));
		const panel = screen.getByRole("tabpanel", { name: "RSVP" });

		expect(within(panel).getByText("RSVPs are closed.")).toBeVisible();
		expect(
			within(panel).getByText("If you plan to come, contact the person who invited you.")
		).toBeVisible();
		expect(within(panel).queryByText(/To change your answer/)).toBeNull();
	});

	it("should show the special note in the details", async () => {
		const { user } = renderWithProviders(
			<GuestPage
				page={buildGuestPage({ details: { ...english, note: "Kindly do not bring gifts." } })}
				mode="guest"
			/>
		);

		await user.click(screen.getByRole("button", { name: "Show details" }));

		const details = screen.getByRole("tabpanel", { name: "Details" });
		expect(within(details).getByText("A note from the hosts")).toBeVisible();
		expect(within(details).getByText("Kindly do not bring gifts.")).toBeVisible();
	});

	it("should say RSVPs are closed and keep showing the answer once they are", async () => {
		const { user } = renderWithProviders(
			<GuestPage
				page={buildGuestPage({
					details: english,
					rsvp: { attending: true, partySize: 1 },
					rsvpClosed: true
				})}
				mode="guest"
				rsvpActions={savingActions()}
			/>
		);

		await user.click(screen.getByRole("button", { name: /✓ 1 person/ }));
		const panel = screen.getByRole("tabpanel", { name: "RSVP" });

		expect(within(panel).getByText("RSVPs are closed.")).toBeVisible();
		expect(within(panel).getByText("Coming, 1 person")).toBeVisible();
		expect(within(panel).queryByRole("radio")).toBeNull();
		expect(within(panel).queryByRole("button", { name: "Change answer" })).toBeNull();
		expect(within(panel).queryByRole("button", { name: "Cancel answer" })).toBeNull();
	});

	it("should lock the form when the server says RSVPs have closed", async () => {
		const actions: RsvpActions = {
			submit: vi.fn<RsvpActions["submit"]>(async () => ({ status: "closed" })),
			cancel: vi.fn<RsvpActions["cancel"]>()
		};
		const { user } = renderWithProviders(
			<GuestPage page={buildGuestPage({ details: english })} mode="guest" rsvpActions={actions} />
		);
		const panel = await openRsvp(user);

		await user.click(within(panel).getByRole("radio", { name: "Sorry, I can't come" }));
		await user.click(within(panel).getByRole("button", { name: "Send answer" }));

		expect(await within(panel).findByText("RSVPs are closed.")).toBeVisible();
		expect(within(panel).queryByRole("radio")).toBeNull();
	});

	it("should show the new seat limit when the host lowered it before the guest sent", async () => {
		const actions: RsvpActions = {
			submit: vi.fn<RsvpActions["submit"]>(async () => ({ status: "party-size", seatLimit: 1 })),
			cancel: vi.fn<RsvpActions["cancel"]>()
		};
		const { user } = renderWithProviders(
			<GuestPage
				page={buildGuestPage({ details: english, seatLimit: 3 })}
				mode="guest"
				rsvpActions={actions}
			/>
		);
		const panel = await openRsvp(user);

		await user.click(within(panel).getByRole("radio", { name: "Yes, I'll come" }));
		await user.click(within(panel).getByRole("button", { name: "One more" }));
		await user.click(within(panel).getByRole("button", { name: "Send answer" }));

		expect(await within(panel).findByText("Choose from 1 to 1 people.")).toBeVisible();
		expect(within(panel).getByText("You can bring up to 1 person, you included.")).toBeVisible();
	});

	it("should ask the guest to try again when the server is busy", async () => {
		const actions: RsvpActions = {
			submit: vi.fn<RsvpActions["submit"]>(async () => ({ status: "busy" })),
			cancel: vi.fn<RsvpActions["cancel"]>()
		};
		const { user } = renderWithProviders(
			<GuestPage page={buildGuestPage({ details: english })} mode="guest" rsvpActions={actions} />
		);
		const panel = await openRsvp(user);

		await user.click(within(panel).getByRole("radio", { name: "Sorry, I can't come" }));
		await user.click(within(panel).getByRole("button", { name: "Send answer" }));

		expect(
			await within(panel).findByText("Your answer could not be sent. Please try again.")
		).toBeVisible();
		expect(within(panel).getByRole("button", { name: "Send answer" })).toBeEnabled();
	});

	it("should never send an RSVP from the host's preview", async () => {
		const actions = savingActions();
		const { user } = renderWithProviders(
			<GuestPage page={buildGuestPage({ details: english })} mode="preview" rsvpActions={actions} />
		);
		const panel = await openRsvp(user);

		await user.click(within(panel).getByRole("radio", { name: "Sorry, I can't come" }));

		expect(within(panel).getByText("RSVPs are off in a preview.")).toBeVisible();
		expect(within(panel).getByRole("button", { name: "Send answer" })).toBeDisabled();
		expect(actions.submit).not.toHaveBeenCalled();
	});
});

describe("GuestPage event link join", () => {
	beforeEach(() => {
		vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-01T10:00:00Z") });
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	const visitorPage = (overrides: Parameters<typeof buildGuestPage>[0] = {}) =>
		buildGuestPage({ guestName: null, details: { language: "en" }, ...overrides });

	const joinedCode = "AbCdEfGhIjKlMnOpQrStUv";

	function joiningAction() {
		return vi.fn<EventLinkJoinAction>(async () => ({ status: "joined", code: joinedCode }));
	}

	async function openRsvp(user: UserEvent) {
		await user.click(screen.getByRole("button", { name: "RSVP" }));
		return screen.getByRole("tabpanel", { name: "RSVP" });
	}

	it("should send the visitor's name, phone and answer, then go to their own invitation", async () => {
		const join = joiningAction();
		const { user } = renderWithProviders(
			<GuestPage page={visitorPage({ seatLimit: 3 })} mode="guest" joinAction={join} />
		);
		const panel = await openRsvp(user);

		await user.type(within(panel).getByLabelText("Your name"), "  Karim Ahmed ");
		await user.type(within(panel).getByLabelText("Phone (optional)"), "01711-000000");
		await user.click(within(panel).getByRole("radio", { name: "Yes, I'll come" }));
		await user.click(within(panel).getByRole("button", { name: "One more" }));
		await user.click(within(panel).getByRole("button", { name: "Send answer" }));

		expect(join).toHaveBeenCalledWith({
			name: "Karim Ahmed",
			phone: "01711-000000",
			attending: "yes",
			partySize: 2
		});
		expect(routerMock.replace).toHaveBeenCalledWith(`/i/${joinedCode}`);
	});

	it("should show placeholders on the name and phone fields", async () => {
		const { user } = renderWithProviders(
			<GuestPage page={visitorPage()} mode="guest" joinAction={joiningAction()} />
		);
		const panel = await openRsvp(user);

		expect(within(panel).getByLabelText("Your name")).toHaveAttribute("placeholder");
		expect(within(panel).getByLabelText("Phone (optional)")).toHaveAttribute("placeholder");
	});

	it("should ask for a name next to the field and send nothing without one", async () => {
		const join = joiningAction();
		const { user } = renderWithProviders(
			<GuestPage page={visitorPage()} mode="guest" joinAction={join} />
		);
		const panel = await openRsvp(user);

		await user.click(within(panel).getByRole("radio", { name: "Sorry, I can't come" }));
		await user.click(within(panel).getByRole("button", { name: "Send answer" }));

		expect(await within(panel).findByText("Enter your name.")).toBeVisible();
		expect(within(panel).getByLabelText("Your name")).toHaveAttribute("aria-invalid", "true");
		expect(join).not.toHaveBeenCalled();
	});

	it("should ask in Bengali on a Bengali event", async () => {
		const { user } = renderWithProviders(
			<GuestPage
				page={buildGuestPage({ guestName: null })}
				mode="guest"
				joinAction={joiningAction()}
			/>
		);
		await user.click(screen.getByRole("button", { name: "উপস্থিতি জানান" }));
		const panel = screen.getByRole("tabpanel", { name: "উপস্থিতি" });

		expect(within(panel).getByLabelText("আপনার নাম")).toBeVisible();
		expect(within(panel).getByLabelText("ফোন নম্বর (ঐচ্ছিক)")).toBeVisible();
	});

	it("should turn off the send button while the answer is being sent", async () => {
		const join = vi.fn<EventLinkJoinAction>(() => new Promise(() => {}));
		const { user } = renderWithProviders(
			<GuestPage page={visitorPage()} mode="guest" joinAction={join} />
		);
		const panel = await openRsvp(user);

		await user.type(within(panel).getByLabelText("Your name"), "Karim");
		await user.click(within(panel).getByRole("radio", { name: "Sorry, I can't come" }));
		await user.click(within(panel).getByRole("button", { name: "Send answer" }));

		expect(await within(panel).findByRole("button", { name: /Send answer/ })).toBeDisabled();
	});

	it.each([
		{ status: "unavailable", message: "This invitation is no longer available." },
		{ status: "busy", message: "Your answer could not be sent. Please try again." },
		{ status: "preview", message: "RSVPs are off in a preview." }
	] as const)(
		"should say so and stay on the page when the server answers $status",
		async ({ status, message }) => {
			const join = vi.fn<EventLinkJoinAction>(async () => ({ status }));
			const { user } = renderWithProviders(
				<GuestPage page={visitorPage()} mode="guest" joinAction={join} />
			);
			const panel = await openRsvp(user);

			await user.type(within(panel).getByLabelText("Your name"), "Karim");
			await user.click(within(panel).getByRole("radio", { name: "Sorry, I can't come" }));
			await user.click(within(panel).getByRole("button", { name: "Send answer" }));

			expect(await within(panel).findByText(message)).toBeVisible();
			expect(routerMock.replace).not.toHaveBeenCalled();
		}
	);

	it("should show RSVPs closed when the deadline passed while the visitor was on the page", async () => {
		const join = vi.fn<EventLinkJoinAction>(async () => ({ status: "closed" }));
		const { user } = renderWithProviders(
			<GuestPage page={visitorPage()} mode="guest" joinAction={join} />
		);
		const panel = await openRsvp(user);

		await user.type(within(panel).getByLabelText("Your name"), "Karim");
		await user.click(within(panel).getByRole("radio", { name: "Sorry, I can't come" }));
		await user.click(within(panel).getByRole("button", { name: "Send answer" }));

		expect(await within(panel).findByText("RSVPs are closed.")).toBeVisible();
		expect(within(panel).queryByLabelText("Your name")).toBeNull();
	});

	it("should show RSVPs closed and no form after the deadline", async () => {
		const { user } = renderWithProviders(
			<GuestPage
				page={visitorPage({ rsvpClosed: true })}
				mode="guest"
				joinAction={joiningAction()}
			/>
		);
		await user.click(screen.getByRole("button", { name: "RSVPs closed" }));
		const panel = screen.getByRole("tabpanel", { name: "RSVP" });

		expect(within(panel).getByText("RSVPs are closed.")).toBeVisible();
		expect(within(panel).queryByLabelText("Your name")).toBeNull();
	});

	it("should never join from the host's preview", async () => {
		const join = joiningAction();
		const { user } = renderWithProviders(
			<GuestPage page={visitorPage()} mode="preview" joinAction={join} />
		);
		const panel = await openRsvp(user);

		expect(within(panel).getByText("RSVPs are off in a preview.")).toBeVisible();
		expect(within(panel).getByRole("button", { name: "Send answer" })).toBeDisabled();
	});
});
