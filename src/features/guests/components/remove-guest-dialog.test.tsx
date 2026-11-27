import { renderWithProviders, screen } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { RemoveGuestDialog } from "@/features/guests/components/remove-guest-dialog";
import type { GuestRow } from "@/features/guests/utils/guest-row";
import type { GuestActionResult } from "@/features/invitations/types/guest-action-result";

const guest: GuestRow = {
	id: "8d3c1c1e-6a3b-4d4e-9a52-2f0e7f1d9b10",
	name: "Rahim Uddin",
	phone: "",
	seatLimit: 2,
	seatLimitOverride: null,
	hasDuplicateName: false,
	opened: false,
	sent: false,
	link: "https://invito.test/i/AbCdEfGhIjKlMnOpQrStUv"
};

function renderDialog(result: GuestActionResult = { ok: true }) {
	const onRemove = vi.fn<(guestId: string) => Promise<GuestActionResult>>();
	onRemove.mockResolvedValue(result);
	const view = renderWithProviders(<RemoveGuestDialog guest={guest} onRemove={onRemove} />);
	return { ...view, onRemove };
}

describe("RemoveGuestDialog", () => {
	it("should ask before removing and remove the guest when the host confirms", async () => {
		const { user, onRemove } = renderDialog();

		await user.click(screen.getByRole("button", { name: "Remove Rahim Uddin" }));

		expect(await screen.findByRole("alertdialog", { name: "Remove Rahim Uddin?" })).toBeVisible();
		expect(onRemove).not.toHaveBeenCalled();

		await user.click(screen.getByRole("button", { name: "Remove guest" }));

		expect(onRemove).toHaveBeenCalledWith(guest.id);
		await vi.waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
	});

	it("should keep the guest when the host cancels", async () => {
		const { user, onRemove } = renderDialog();

		await user.click(screen.getByRole("button", { name: "Remove Rahim Uddin" }));
		await user.click(await screen.findByRole("button", { name: "Keep guest" }));

		await vi.waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
		expect(onRemove).not.toHaveBeenCalled();
	});

	it("should stay open with the message when the guest could not be removed", async () => {
		const { user } = renderDialog({
			ok: false,
			message: "This guest is no longer on the list.",
			fieldErrors: []
		});

		await user.click(screen.getByRole("button", { name: "Remove Rahim Uddin" }));
		await user.click(await screen.findByRole("button", { name: "Remove guest" }));

		expect(await screen.findByText("This guest is no longer on the list.")).toBeVisible();
		expect(screen.getByRole("alertdialog")).toBeVisible();
	});
});
