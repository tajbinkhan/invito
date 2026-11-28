import { renderWithProviders, screen } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import type { SaveShareMessageResult } from "@/features/invitations/types/share-action-result";
import { ShareMessageForm } from "@/features/sharing/components/share-message-form";
import type { ShareMessageValues } from "@/features/sharing/schemas/share-message-schema";
import { defaultShareTemplate } from "@/features/sharing/utils/share-message";

const link = "https://invito.test/i/AbCdEfGhIjKlMnOpQrStUv";

function renderForm(
	result: SaveShareMessageResult = { ok: true },
	template = "Hi {guest}, {event}: {link}"
) {
	const onSave = vi.fn<(values: ShareMessageValues) => Promise<SaveShareMessageResult>>();
	onSave.mockResolvedValue(result);
	const view = renderWithProviders(
		<ShareMessageForm
			template={template}
			defaultTemplate={defaultShareTemplate("en")}
			eventTitle="Walima Invitation"
			preview={{ guestName: "Rahim Uddin", link }}
			onSave={onSave}
		/>
	);
	return { ...view, onSave };
}

describe("ShareMessageForm", () => {
	it("should show the saved message and how it reads for a guest", () => {
		renderForm();

		expect(screen.getByLabelText("Message")).toHaveValue("Hi {guest}, {event}: {link}");
		expect(screen.getByRole("region", { name: "How Rahim Uddin sees it" })).toHaveTextContent(
			`Hi Rahim Uddin, Walima Invitation: ${link}`
		);
	});

	it("should save the edited message and say it was saved", async () => {
		const { user, onSave } = renderForm();

		await user.clear(screen.getByLabelText("Message"));
		await user.type(screen.getByLabelText("Message"), "Salam {{guest}! {{link}");
		await user.click(screen.getByRole("button", { name: "Save message" }));

		expect(onSave).toHaveBeenCalledWith({ template: "Salam {guest}! {link}" });
		expect(await screen.findByRole("status")).toHaveTextContent("Message saved.");
	});

	it("should put the default message back in the box", async () => {
		const { user } = renderForm();

		await user.click(screen.getByRole("button", { name: "Use the starting message" }));

		expect(screen.getByLabelText("Message")).toHaveValue(defaultShareTemplate("en"));
	});

	it("should not save a message without the link", async () => {
		const { user, onSave } = renderForm();

		await user.clear(screen.getByLabelText("Message"));
		await user.type(screen.getByLabelText("Message"), "Hi {{guest}");
		await user.click(screen.getByRole("button", { name: "Save message" }));

		expect(
			await screen.findByText("Keep {link} in the message so each guest gets their link")
		).toBeVisible();
		expect(onSave).not.toHaveBeenCalled();
	});

	it("should show the server's message when saving fails", async () => {
		const { user } = renderForm({
			ok: false,
			message: "This event could not be found.",
			fieldErrors: []
		});

		await user.click(screen.getByRole("button", { name: "Save message" }));

		expect(await screen.findByText("This event could not be found.")).toBeVisible();
	});
});
