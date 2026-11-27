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
});
