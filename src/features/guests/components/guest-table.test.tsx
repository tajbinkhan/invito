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

	it("should open the edit and remove dialogs from a guest's menu", async () => {
		const { user } = renderWithProviders(
			<GuestTable
				guests={[row({ name: "Rahim Uddin" })]}
				defaultSeatLimit={2}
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
				guests={[row({ name: "Rahim Uddin", sent: true }), row({ name: "Nasima Akter" })]}
				defaultSeatLimit={2}
				onSave={vi.fn()}
				onRemove={vi.fn()}
				share={{
					eventTitle: "Walima",
					template: "Hi {guest}: {link}",
					canShare: true,
					onSent: vi.fn()
				}}
			/>
		);

		expect(screen.getByRole("link", { name: "WhatsApp Rahim Uddin" })).toHaveTextContent("Resend");
		expect(screen.getByRole("link", { name: "WhatsApp Nasima Akter" })).toHaveTextContent(
			"WhatsApp"
		);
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
				onSave={vi.fn()}
				onRemove={vi.fn()}
				share={{ eventTitle: "Walima", template: "Hi {guest}: {link}", canShare: true, onSent }}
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
				onSave={vi.fn()}
				onRemove={vi.fn()}
				share={{
					eventTitle: "Walima",
					template: "Hi {guest}: {link}",
					canShare: true,
					onSent: vi.fn()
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
