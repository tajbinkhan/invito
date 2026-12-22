import { buildGuestRow as row } from "../../../../test/factories/guest-row.factory";
import { renderWithProviders, screen, within } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { GuestTable } from "@/features/guests/components/guest-table";

describe("GuestTable", () => {
	it("should show whether each invitation was opened, sent or not sent yet", () => {
		renderWithProviders(
			<GuestTable
				guests={[
					row({ name: "Rahim Uddin", sent: true, opened: true }),
					row({ name: "Nasima Akter", sent: true }),
					row({ name: "Salma Begum" })
				]}
				defaultSeatLimit={2}
				eventDesignId="red-and-gold"
				onSave={vi.fn()}
				onRemove={vi.fn()}
			/>
		);

		expect(screen.getByRole("columnheader", { name: "Invitation" })).toBeVisible();
		const [, opened, sent, notSent] = screen.getAllByRole("row");
		expect(within(opened).getByText("Opened")).toBeVisible();
		expect(within(sent).getByText("Sent, not opened")).toBeVisible();
		expect(within(notSent).getByText("Not sent")).toBeVisible();
	});

	it("should name a guest's own design and nothing for guests on the event's design", () => {
		renderWithProviders(
			<GuestTable
				guests={[row({ name: "Rahim Uddin", designId: "navy-jali" }), row({ name: "Salma Begum" })]}
				defaultSeatLimit={2}
				eventDesignId="red-and-gold"
				onSave={vi.fn()}
				onRemove={vi.fn()}
			/>
		);

		const [, own, eventDesign] = screen.getAllByRole("row");
		expect(within(own).getByText("Navy jali design")).toBeVisible();
		expect(within(eventDesign).queryByText(/ design$/)).toBeNull();
	});

	it("should mark only the guests who joined via the event link", () => {
		renderWithProviders(
			<GuestTable
				guests={[
					row({ name: "Karim Ahmed", joinedVia: "event-link" }),
					row({ name: "Salma Begum", joinedVia: "host" })
				]}
				defaultSeatLimit={2}
				eventDesignId="red-and-gold"
				onSave={vi.fn()}
				onRemove={vi.fn()}
			/>
		);

		const [, selfJoined, hostAdded] = screen.getAllByRole("row");
		expect(within(selfJoined).getByText("Joined via event link")).toBeVisible();
		expect(within(hostAdded).queryByText("Joined via event link")).toBeNull();
	});

	it("should save the design picked for a guest in the edit dialog", async () => {
		const onSave = vi.fn().mockResolvedValue({ ok: true });
		const { user } = renderWithProviders(
			<GuestTable
				guests={[row({ id: "guest-1", name: "Rahim Uddin" })]}
				defaultSeatLimit={2}
				eventDesignId="red-and-gold"
				onSave={onSave}
				onRemove={vi.fn()}
			/>
		);
		await user.click(screen.getByRole("button", { name: "More for Rahim Uddin" }));
		await user.click(await screen.findByRole("menuitem", { name: "Edit guest" }));
		const dialog = within(await screen.findByRole("dialog", { name: "Edit guest" }));
		expect(dialog.getByRole("combobox", { name: "Card design" })).toHaveTextContent(
			"Event's design (Red and gold)"
		);

		await user.click(dialog.getByRole("combobox", { name: "Card design" }));
		await user.click(await screen.findByRole("option", { name: "Jamdani" }));
		await user.click(dialog.getByRole("button", { name: "Save guest" }));

		await expect
			.poll(() => onSave.mock.calls)
			.toEqual([
				["guest-1", { name: "Rahim Uddin", phone: "", seatLimit: undefined, design: "jamdani" }]
			]);
	});

	it("should open the edit and remove dialogs from a guest's menu", async () => {
		const { user } = renderWithProviders(
			<GuestTable
				guests={[row({ name: "Rahim Uddin" })]}
				defaultSeatLimit={2}
				eventDesignId="red-and-gold"
				onSave={vi.fn()}
				onRemove={vi.fn()}
			/>
		);

		await user.click(screen.getByRole("button", { name: "More for Rahim Uddin" }));
		await user.click(await screen.findByRole("menuitem", { name: "Edit guest" }));
		expect(await screen.findByRole("dialog", { name: "Edit guest" })).toBeVisible();
		await user.keyboard("{Escape}");

		await user.click(screen.getByRole("button", { name: "More for Rahim Uddin" }));
		await user.click(await screen.findByRole("menuitem", { name: "Remove guest" }));
		expect(await screen.findByRole("alertdialog", { name: "Remove Rahim Uddin?" })).toBeVisible();
	});

	it("should say Resend once a guest's invitation was sent", () => {
		renderWithProviders(
			<GuestTable
				guests={[
					row({ name: "Rahim Uddin", sent: true, shareStep: "resend" }),
					row({ name: "Nasima Akter" })
				]}
				defaultSeatLimit={2}
				eventDesignId="red-and-gold"
				onSave={vi.fn()}
				onRemove={vi.fn()}
				share={{
					eventTitle: "Walima",
					template: "Hi {guest}: {link}",
					reminderTemplate: "Coming, {guest}? {link}",
					canShare: true,
					onSent: vi.fn(),
					onReminded: vi.fn()
				}}
			/>
		);

		expect(screen.getByRole("link", { name: "WhatsApp Rahim Uddin" })).toHaveTextContent("Resend");
		expect(screen.getByRole("link", { name: "WhatsApp Nasima Akter" })).toHaveTextContent(
			"WhatsApp"
		);
	});

	it("should send the reminder, not the invitation, to a guest who is due one", async () => {
		const onSent = vi.fn().mockResolvedValue({ ok: true });
		const onReminded = vi.fn().mockResolvedValue({ ok: true });
		const { user } = renderWithProviders(
			<GuestTable
				guests={[
					row({ id: "guest-1", name: "Rahim Uddin", sent: true, shareStep: "remind" }),
					row({ id: "guest-2", name: "Nasima Akter" })
				]}
				defaultSeatLimit={2}
				eventDesignId="red-and-gold"
				onSave={vi.fn()}
				onRemove={vi.fn()}
				share={{
					eventTitle: "Walima",
					template: "Hi {guest}: {link}",
					reminderTemplate: "Coming, {guest}? {link}",
					canShare: true,
					onSent,
					onReminded
				}}
			/>
		);
		const remind = screen.getByRole("link", { name: "Remind on WhatsApp: Rahim Uddin" });
		// jsdom can't open the WhatsApp tab; only the click matters here.
		remind.addEventListener("click", event => event.preventDefault());

		await user.click(remind);

		expect(remind).toHaveAttribute(
			"href",
			`https://wa.me/?text=${encodeURIComponent(`Coming, Rahim Uddin? ${row().link}`)}`
		);
		expect(onReminded).toHaveBeenCalledWith("guest-1");
		expect(onSent).not.toHaveBeenCalled();
	});

	it("should show when a guest was last reminded until they answer", () => {
		renderWithProviders(
			<GuestTable
				guests={[
					row({ name: "Rahim Uddin", sent: true, reminded: "8 Dec" }),
					row({
						name: "Nasima Akter",
						sent: true,
						reminded: "8 Dec",
						rsvp: { attending: true, partySize: 2 }
					}),
					row({ name: "Salma Begum", sent: true })
				]}
				defaultSeatLimit={2}
				eventDesignId="red-and-gold"
				onSave={vi.fn()}
				onRemove={vi.fn()}
			/>
		);

		const [, waiting, answered, neverReminded] = screen.getAllByRole("row");
		expect(within(waiting).getByText("Reminded 8 Dec")).toBeVisible();
		expect(within(answered).queryByText(/^Reminded/)).toBeNull();
		expect(within(neverReminded).queryByText(/^Reminded/)).toBeNull();
	});

	it("should show each guest's RSVP and party size", () => {
		renderWithProviders(
			<GuestTable
				guests={[
					row({ name: "Rahim Uddin", rsvp: { attending: true, partySize: 2 } }),
					row({ name: "Nasima Akter", rsvp: { attending: false, partySize: 0 } }),
					row({ name: "Salma Begum" })
				]}
				defaultSeatLimit={2}
				eventDesignId="red-and-gold"
				onSave={vi.fn()}
				onRemove={vi.fn()}
			/>
		);

		expect(screen.getByRole("columnheader", { name: "RSVP" })).toBeVisible();
		const [, coming, notComing, noAnswer] = screen.getAllByRole("row");
		expect(within(coming).getByText("Coming, 2")).toBeVisible();
		expect(within(notComing).getByText("Not coming")).toBeVisible();
		expect(within(noAnswer).getByText("No answer")).toBeVisible();
	});

	it("should flag a guest whose party size is over their current seat limit", () => {
		renderWithProviders(
			<GuestTable
				guests={[
					row({
						name: "Rahim Uddin",
						seatLimit: 2,
						rsvp: { attending: true, partySize: 4 },
						overLimit: true
					}),
					row({ name: "Nasima Akter", seatLimit: 2, rsvp: { attending: true, partySize: 2 } })
				]}
				defaultSeatLimit={2}
				eventDesignId="red-and-gold"
				onSave={vi.fn()}
				onRemove={vi.fn()}
			/>
		);

		const [, over, withinLimit] = screen.getAllByRole("row");
		expect(within(over).getByText("Over seat limit")).toBeVisible();
		expect(within(withinLimit).queryByText("Over seat limit")).toBeNull();
	});

	it("should fill each guest's WhatsApp message and mark the right guest sent", async () => {
		const onSent = vi.fn().mockResolvedValue({ ok: true });
		const { user } = renderWithProviders(
			<GuestTable
				guests={[
					row({ id: "guest-1", name: "Rahim Uddin", phone: "01711223344" }),
					row({ id: "guest-2", name: "Nasima Akter", link: "https://invito.test/i/second" })
				]}
				defaultSeatLimit={2}
				eventDesignId="red-and-gold"
				onSave={vi.fn()}
				onRemove={vi.fn()}
				share={{
					eventTitle: "Walima",
					template: "Hi {guest}: {link}",
					reminderTemplate: "Coming, {guest}? {link}",
					canShare: true,
					onSent,
					onReminded: vi.fn()
				}}
			/>
		);

		expect(screen.getByRole("link", { name: "WhatsApp Nasima Akter" })).toHaveAttribute(
			"href",
			`https://wa.me/?text=${encodeURIComponent("Hi Nasima Akter: https://invito.test/i/second")}`
		);
		await user.click(screen.getByRole("button", { name: "Copy link for Nasima Akter" }));

		expect(onSent).toHaveBeenCalledWith("guest-2");
	});

	it("should tell guests with the same name apart in their share buttons' labels", () => {
		renderWithProviders(
			<GuestTable
				guests={[
					row({ name: "Kamal Hossain", phone: "", hasDuplicateName: true }),
					row({ name: "Kamal Hossain", phone: "01822119900", hasDuplicateName: true })
				]}
				defaultSeatLimit={2}
				eventDesignId="red-and-gold"
				onSave={vi.fn()}
				onRemove={vi.fn()}
				share={{
					eventTitle: "Walima",
					template: "Hi {guest}: {link}",
					reminderTemplate: "Coming, {guest}? {link}",
					canShare: true,
					onSent: vi.fn(),
					onReminded: vi.fn()
				}}
			/>
		);

		expect(
			screen.getByRole("button", { name: "Copy link for Kamal Hossain (no phone)" })
		).toBeVisible();
		expect(
			screen.getByRole("button", { name: "Copy link for Kamal Hossain (01822119900)" })
		).toBeVisible();
	});
});
