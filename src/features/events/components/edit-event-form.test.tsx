import { buildEventDetails } from "../../../../test/factories/event-details.factory";
import { renderWithProviders, screen, within } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { EditEventForm } from "@/features/events/components/edit-event-form";
import { changeDesignAction } from "@/features/invitations/actions/event-actions";

// The Server Actions run on the server; here they are stand-ins, and the
// actions' own tests cover them against the database.
vi.mock("@/features/invitations/actions/event-actions", () => ({
	changeDesignAction: vi.fn(),
	updateEventAction: vi.fn()
}));

const eventId = "6f1c2a52-6a0d-4d36-9d8e-1f2b3c4d5e6f";

function renderEditForm() {
	return renderWithProviders(
		<EditEventForm
			eventId={eventId}
			status="draft"
			designId="red-and-gold"
			details={buildEventDetails()}
		/>
	);
}

describe("EditEventForm design switcher", () => {
	it("should save the new design and show it when the host picks another one", async () => {
		vi.mocked(changeDesignAction).mockResolvedValue({ ok: true, designId: "navy-jali" });
		const { user } = renderEditForm();

		await user.click(screen.getByRole("button", { name: "Change design" }));
		const dialog = await screen.findByRole("dialog");
		await user.click(within(dialog).getByRole("radio", { name: "Navy jali" }));
		await user.click(within(dialog).getByRole("button", { name: "Use this design" }));

		await expect.poll(() => screen.queryByRole("dialog")).toBeNull();
		expect(screen.getByText("Navy jali design. The card updates as you type.")).toBeVisible();
		expect(changeDesignAction).toHaveBeenCalledWith(eventId, "navy-jali");
	});

	it("should keep the dialog open with the message when the design cannot be saved", async () => {
		vi.mocked(changeDesignAction).mockResolvedValue({
			ok: false,
			message: "This event could not be found."
		});
		const { user } = renderEditForm();

		await user.click(screen.getByRole("button", { name: "Change design" }));
		const dialog = await screen.findByRole("dialog");
		await user.click(within(dialog).getByRole("radio", { name: "Jamdani" }));
		await user.click(within(dialog).getByRole("button", { name: "Use this design" }));

		expect(await within(dialog).findByRole("alert")).toHaveTextContent(
			"This event could not be found."
		);
		expect(screen.getByText("Red and gold design. The card updates as you type.")).toBeVisible();
	});
});
