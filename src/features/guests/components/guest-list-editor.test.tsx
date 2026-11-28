import { buildGuestRow } from "../../../../test/factories/guest-row.factory";
import { renderWithProviders, screen } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { GuestListEditor } from "@/features/guests/components/guest-list-editor";
import { addGuestAction } from "@/features/invitations/actions/guest-actions";

vi.mock("@/features/invitations/actions/guest-actions", () => ({
	addGuestAction: vi.fn(),
	addPastedGuestsAction: vi.fn(),
	removeGuestAction: vi.fn(),
	updateGuestAction: vi.fn()
}));
vi.mock("@/features/invitations/actions/share-actions", () => ({ markSentAction: vi.fn() }));

const share = { eventTitle: "Walima", template: "{guest}, you're invited. {link}", canShare: true };

describe("GuestListEditor", () => {
	it("should keep the added message when the first guest replaces the empty state", async () => {
		vi.mocked(addGuestAction).mockResolvedValue({ ok: true, added: 1, duplicateNames: [] });
		const { user, rerender } = renderWithProviders(
			<GuestListEditor
				eventId="event-1"
				defaultSeatLimit={2}
				eventDesignId="red-and-gold"
				guests={[]}
				share={share}
			/>
		);

		await user.click(screen.getByRole("button", { name: "Add guests" }));
		await user.type(screen.getByLabelText("Guest's name"), "Selina Haque");
		await user.click(screen.getByRole("button", { name: "Add guest" }));
		expect(await screen.findByText("Added 1 guest.")).toBeVisible();
		// The server sends the refreshed list after the action.
		rerender(
			<GuestListEditor
				eventId="event-1"
				defaultSeatLimit={2}
				eventDesignId="red-and-gold"
				guests={[buildGuestRow({ name: "Selina Haque" })]}
				share={share}
			/>
		);

		expect(screen.getByText("Added 1 guest.")).toBeVisible();
		expect(screen.getByRole("dialog", { name: "Add guests" })).toBeVisible();
	});
});
