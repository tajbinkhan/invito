import { renderWithProviders, screen, within } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { DeleteEventButton } from "@/features/events/components/delete-event-button";
import type { DeleteEventResult } from "@/features/invitations/types/delete-event-result";

function renderButton(result: DeleteEventResult = { ok: true }) {
	const onDelete = vi.fn<() => Promise<DeleteEventResult>>();
	onDelete.mockResolvedValue(result);
	const view = renderWithProviders(<DeleteEventButton onDelete={onDelete} />);
	return { ...view, onDelete };
}

describe("DeleteEventButton", () => {
	it("should ask before deleting and delete when the host confirms", async () => {
		const { user, onDelete } = renderButton();

		await user.click(screen.getByRole("button", { name: "Delete event" }));

		const dialog = await screen.findByRole("alertdialog", { name: "Delete this event?" });
		expect(dialog).toBeVisible();
		expect(onDelete).not.toHaveBeenCalled();

		await user.click(within(dialog).getByRole("button", { name: "Delete event" }));

		expect(onDelete).toHaveBeenCalledOnce();
	});

	it("should keep the event when the host cancels", async () => {
		const { user, onDelete } = renderButton();
		await user.click(screen.getByRole("button", { name: "Delete event" }));

		await user.click(await screen.findByRole("button", { name: "Keep event" }));

		expect(onDelete).not.toHaveBeenCalled();
		await vi.waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
	});

	it("should show the error and stay open when deleting fails", async () => {
		const { user } = renderButton({ ok: false, message: "This event could not be found." });
		await user.click(screen.getByRole("button", { name: "Delete event" }));

		const dialog = await screen.findByRole("alertdialog");
		await user.click(within(dialog).getByRole("button", { name: "Delete event" }));

		expect(await screen.findByText("This event could not be found.")).toBeVisible();
		expect(screen.getByRole("alertdialog")).toBeVisible();
	});
});
