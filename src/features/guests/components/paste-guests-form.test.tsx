import { renderWithProviders, screen } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { PasteGuestsForm } from "@/features/guests/components/paste-guests-form";
import type { AddGuestsActionResult } from "@/features/invitations/types/guest-action-result";

function renderForm(result: AddGuestsActionResult = { ok: true, added: 2, duplicateNames: [] }) {
	const onAdd = vi.fn<(pasted: { text: string }) => Promise<AddGuestsActionResult>>();
	onAdd.mockResolvedValue(result);
	const view = renderWithProviders(<PasteGuestsForm onAdd={onAdd} />);
	return { ...view, onAdd };
}

describe("PasteGuestsForm", () => {
	it("should send the pasted text and say how many guests were added", async () => {
		const { user, onAdd } = renderForm();

		await user.type(screen.getByLabelText("Guest list"), "Rahim Uddin 01711223344{enter}Selina");
		await user.click(screen.getByRole("button", { name: /add guests/i }));

		expect(await screen.findByText("Added 2 guests.")).toBeVisible();
		expect(onAdd).toHaveBeenCalledWith({ text: "Rahim Uddin 01711223344\nSelina" });
		expect(screen.getByLabelText("Guest list")).toHaveValue("");
	});

	it("should warn about repeated names after adding them", async () => {
		const { user } = renderForm({ ok: true, added: 3, duplicateNames: ["Rahim Uddin"] });

		await user.type(
			screen.getByLabelText("Guest list"),
			"Rahim Uddin{enter}Rahim Uddin{enter}Selina"
		);
		await user.click(screen.getByRole("button", { name: /add guests/i }));

		expect(await screen.findByText("Added 3 guests.")).toBeVisible();
		expect(screen.getByText("This name is on the list more than once")).toBeVisible();
		expect(screen.getByText(/^Rahim Uddin\. The guests were added anyway/)).toBeVisible();
	});

	it("should point at a bad line and not send the list", async () => {
		const { user, onAdd } = renderForm();

		await user.type(screen.getByLabelText("Guest list"), "Rahim Uddin{enter}01711223344");
		await user.click(screen.getByRole("button", { name: /add guests/i }));

		expect(await screen.findByText("Line 2 has a phone number but no name.")).toBeVisible();
		expect(onAdd).not.toHaveBeenCalled();
	});

	it("should show the server's message when the list could not be added", async () => {
		const { user } = renderForm({
			ok: false,
			message: "This event could not be found.",
			fieldErrors: []
		});

		await user.type(screen.getByLabelText("Guest list"), "Rahim Uddin");
		await user.click(screen.getByRole("button", { name: /add guests/i }));

		expect(await screen.findByText("This event could not be found.")).toBeVisible();
		expect(screen.getByLabelText("Guest list")).toHaveValue("Rahim Uddin");
	});

	it("should disable the button while the list is being added", async () => {
		const { user, onAdd } = renderForm();
		let finish: (result: AddGuestsActionResult) => void = () => {};
		onAdd.mockReturnValue(new Promise(resolve => (finish = resolve)));

		await user.type(screen.getByLabelText("Guest list"), "Rahim Uddin");
		await user.click(screen.getByRole("button", { name: /add guests/i }));

		expect(await screen.findByRole("button", { name: /add guests/i })).toBeDisabled();
		finish({ ok: true, added: 1, duplicateNames: [] });
		expect(await screen.findByText("Added 1 guest.")).toBeVisible();
	});
});
