import { buildGuestRow } from "../../../../test/factories/guest-row.factory";
import { renderWithProviders, screen, waitFor, within } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { GuestListEditor } from "@/features/guests/components/guest-list-editor";
import {
	addGuestAction,
	addPastedGuestsAction,
	removeGuestAction,
	updateGuestAction
} from "@/features/invitations/actions/guest-actions";
import { markRemindedAction } from "@/features/invitations/actions/share-actions";
import type { GuestActionResult } from "@/features/invitations/types/guest-action-result";

vi.mock("@/features/invitations/actions/guest-actions", () => ({
	addGuestAction: vi.fn(),
	addPastedGuestsAction: vi.fn(),
	removeGuestAction: vi.fn(),
	updateGuestAction: vi.fn()
}));
vi.mock("@/features/invitations/actions/share-actions", () => ({
	markSentAction: vi.fn(),
	markRemindedAction: vi.fn()
}));

const share = {
	eventTitle: "Walima",
	template: "{guest}, you're invited. {link}",
	reminderTemplate: "{guest}, are you coming? {link}",
	canShare: true
};

/** An action result the test settles by hand, to check the screen while the action runs. */
function deferredResult() {
	let settle: (result: GuestActionResult) => void = () => {};
	const promise = new Promise<GuestActionResult>(resolve => {
		settle = resolve;
	});
	return { promise, settle };
}

const guestGone: GuestActionResult = {
	ok: false,
	message: "This guest is no longer on the list.",
	fieldErrors: []
};

function renderEditor(guests = [buildGuestRow({ name: "Rahim Uddin" })]) {
	return renderWithProviders(
		<GuestListEditor
			eventId="event-1"
			defaultSeatLimit={2}
			eventDesignId="red-and-gold"
			guests={guests}
			share={share}
		/>
	);
}

describe("GuestListEditor", () => {
	it("should record the reminder for the guest the host reminds", async () => {
		vi.mocked(markRemindedAction).mockResolvedValue({ ok: true });
		const { user } = renderEditor([
			buildGuestRow({ id: "guest-1", name: "Rahim Uddin", sent: true, shareStep: "remind" })
		]);
		const remind = screen.getByRole("link", { name: "Remind on WhatsApp: Rahim Uddin" });
		// jsdom can't open the WhatsApp tab; only the click matters here.
		remind.addEventListener("click", event => event.preventDefault());

		await user.click(remind);

		expect(markRemindedAction).toHaveBeenCalledWith("guest-1");
	});

	it("should close the dialog when one guest is added", async () => {
		vi.mocked(addGuestAction).mockResolvedValue({ ok: true, added: 1, duplicateNames: [] });
		const { user } = renderEditor([]);

		await user.click(screen.getByRole("button", { name: "Add guests" }));
		await user.type(screen.getByLabelText("Guest's name"), "Selina Haque");
		await user.click(screen.getByRole("button", { name: "Add guest" }));

		await waitFor(() =>
			expect(screen.queryByRole("dialog", { name: "Add guests" })).not.toBeInTheDocument()
		);
		expect(addGuestAction).toHaveBeenCalledWith("event-1", {
			name: "Selina Haque",
			phone: "",
			design: "event"
		});
	});

	it("should keep the dialog open and say why when adding one guest fails", async () => {
		vi.mocked(addGuestAction).mockResolvedValue({
			ok: false,
			message: "This event could not be found.",
			fieldErrors: []
		});
		const { user } = renderEditor([]);

		await user.click(screen.getByRole("button", { name: "Add guests" }));
		await user.type(screen.getByLabelText("Guest's name"), "Selina Haque");
		await user.click(screen.getByRole("button", { name: "Add guest" }));

		expect(await screen.findByText("This event could not be found.")).toBeVisible();
		expect(screen.getByRole("dialog", { name: "Add guests" })).toBeVisible();
	});

	it("should keep the added message when pasted guests replace the empty state", async () => {
		vi.mocked(addPastedGuestsAction).mockResolvedValue({ ok: true, added: 2, duplicateNames: [] });
		const { user, rerender } = renderEditor([]);

		await user.click(screen.getByRole("button", { name: "Add guests" }));
		await user.click(screen.getByRole("tab", { name: "Paste a list" }));
		await user.type(screen.getByLabelText("Guest list"), "Rahim Uddin{enter}Selina Haque");
		const dialog = within(screen.getByRole("dialog", { name: "Add guests" }));
		await user.click(dialog.getByRole("button", { name: "Add guests" }));
		expect(await screen.findByText("Added 2 guests.")).toBeVisible();
		// The server sends the refreshed list after the action.
		rerender(
			<GuestListEditor
				eventId="event-1"
				defaultSeatLimit={2}
				eventDesignId="red-and-gold"
				guests={[buildGuestRow({ name: "Rahim Uddin" }), buildGuestRow({ name: "Selina Haque" })]}
				share={share}
			/>
		);

		expect(screen.getByText("Added 2 guests.")).toBeVisible();
		expect(screen.getByRole("dialog", { name: "Add guests" })).toBeVisible();
	});

	it("should hide a removed guest when the removal is still saving", async () => {
		const pending = deferredResult();
		vi.mocked(removeGuestAction).mockReturnValue(pending.promise);
		const { user } = renderEditor([
			buildGuestRow({ name: "Rahim Uddin" }),
			buildGuestRow({ name: "Mitu Begum" })
		]);

		await user.click(screen.getByRole("button", { name: "More for Rahim Uddin" }));
		await user.click(await screen.findByRole("menuitem", { name: "Remove guest" }));
		const dialog = within(await screen.findByRole("alertdialog", { name: "Remove Rahim Uddin?" }));
		await user.click(dialog.getByRole("button", { name: "Remove guest" }));

		expect(screen.queryByText("Rahim Uddin")).not.toBeInTheDocument();
		expect(screen.getByText("Mitu Begum")).toBeVisible();
		expect(removeGuestAction).toHaveBeenCalledWith(expect.any(String));
		pending.settle({ ok: true });
	});

	it("should put the guest back and say why when the removal fails", async () => {
		vi.mocked(removeGuestAction).mockResolvedValue(guestGone);
		const { user } = renderEditor();

		await user.click(screen.getByRole("button", { name: "More for Rahim Uddin" }));
		await user.click(await screen.findByRole("menuitem", { name: "Remove guest" }));
		const dialog = within(await screen.findByRole("alertdialog", { name: "Remove Rahim Uddin?" }));
		await user.click(dialog.getByRole("button", { name: "Remove guest" }));

		expect(await screen.findByText("This guest is no longer on the list.")).toBeVisible();
		// The guest comes back once the action's transition ends.
		expect(await screen.findByText("Rahim Uddin")).toBeVisible();
	});

	it("should show the edited name when the edit is still saving", async () => {
		const pending = deferredResult();
		vi.mocked(updateGuestAction).mockReturnValue(pending.promise);
		const { user } = renderEditor();

		await user.click(screen.getByRole("button", { name: "More for Rahim Uddin" }));
		await user.click(await screen.findByRole("menuitem", { name: "Edit guest" }));
		const dialog = within(await screen.findByRole("dialog", { name: "Edit guest" }));
		await user.clear(dialog.getByLabelText("Guest's name"));
		await user.type(dialog.getByLabelText("Guest's name"), "Rahim Uddin Khan");
		await user.click(dialog.getByRole("button", { name: "Save guest" }));

		expect(await screen.findByText("Rahim Uddin Khan")).toBeVisible();
		expect(screen.queryByRole("dialog", { name: "Edit guest" })).not.toBeInTheDocument();
		pending.settle({ ok: true });
	});

	it("should show the old name again and say why when the edit fails", async () => {
		vi.mocked(updateGuestAction).mockResolvedValue(guestGone);
		const { user } = renderEditor();

		await user.click(screen.getByRole("button", { name: "More for Rahim Uddin" }));
		await user.click(await screen.findByRole("menuitem", { name: "Edit guest" }));
		const dialog = within(await screen.findByRole("dialog", { name: "Edit guest" }));
		await user.clear(dialog.getByLabelText("Guest's name"));
		await user.type(dialog.getByLabelText("Guest's name"), "Rahim Uddin Khan");
		await user.click(dialog.getByRole("button", { name: "Save guest" }));

		expect(await screen.findByText("This guest is no longer on the list.")).toBeVisible();
		// The guest comes back once the action's transition ends.
		expect(await screen.findByText("Rahim Uddin")).toBeVisible();
		expect(screen.queryByText("Rahim Uddin Khan")).not.toBeInTheDocument();
	});
});
