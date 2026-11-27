import { renderWithProviders, screen, within } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { GuestTable } from "@/features/guests/components/guest-table";
import type { GuestRow } from "@/features/guests/utils/guest-row";

function row(overrides: Partial<GuestRow>): GuestRow {
	return {
		id: crypto.randomUUID(),
		name: "Rahim Uddin",
		phone: "",
		seatLimit: 2,
		seatLimitOverride: null,
		hasDuplicateName: false,
		opened: false,
		sent: false,
		link: "https://invito.test/i/AbCdEfGhIjKlMnOpQrStUv",
		...overrides
	};
}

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

	it("should show which guests have been sent their invitation", () => {
		renderWithProviders(
			<GuestTable
				guests={[row({ name: "Rahim Uddin", sent: true }), row({ name: "Nasima Akter" })]}
				defaultSeatLimit={2}
				onSave={vi.fn()}
				onRemove={vi.fn()}
			/>
		);

		expect(screen.getByRole("columnheader", { name: "Sent" })).toBeVisible();
		const [, sent, notSent] = screen.getAllByRole("row");
		expect(within(sent).getByText("Sent")).toBeVisible();
		expect(within(notSent).getByText("Not sent")).toBeVisible();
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
});
