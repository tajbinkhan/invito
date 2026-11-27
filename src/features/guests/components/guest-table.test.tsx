import { buildGuestRow as row } from "../../../../test/factories/guest-row.factory";
import { renderWithProviders, screen, within } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { GuestTable } from "@/features/guests/components/guest-table";

describe("GuestTable", () => {
	it("should show which guests have opened their invitation", () => {
		renderWithProviders(
			<GuestTable
				guests={[row({ name: "Rahim Uddin", opened: true }), row({ name: "Nasima Akter" })]}
				defaultSeatLimit={2}
				onSave={vi.fn()}
				onRemove={vi.fn()}
			/>
		);

		expect(screen.getByRole("columnheader", { name: "Opened" })).toBeVisible();
		const [, opened, notOpened] = screen.getAllByRole("row");
		expect(within(opened).getByText("Opened")).toBeVisible();
		expect(within(notOpened).getByText("Not yet")).toBeVisible();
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

		const [, over, within2] = screen.getAllByRole("row");
		expect(within(over).getByText("Over seat limit")).toBeVisible();
		expect(within(within2).queryByText("Over seat limit")).toBeNull();
	});
});
