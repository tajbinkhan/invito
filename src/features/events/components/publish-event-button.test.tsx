import { renderWithProviders, screen } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { PublishEventButton } from "@/features/events/components/publish-event-button";
import type { PublishEventResult } from "@/features/invitations/types/publish-event-result";

function renderButton(result: PublishEventResult = { ok: true }) {
	const onPublish = vi.fn<() => Promise<PublishEventResult>>();
	onPublish.mockResolvedValue(result);
	const view = renderWithProviders(<PublishEventButton onPublish={onPublish} />);
	return { ...view, onPublish };
}

describe("PublishEventButton", () => {
	it("should ask before publishing and publish when the host confirms", async () => {
		const { user, onPublish } = renderButton();

		await user.click(screen.getByRole("button", { name: "Publish" }));

		expect(await screen.findByRole("alertdialog", { name: "Publish this event?" })).toBeVisible();
		expect(onPublish).not.toHaveBeenCalled();

		await user.click(screen.getByRole("button", { name: "Publish event" }));

		expect(onPublish).toHaveBeenCalledOnce();
		await vi.waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
	});

	it("should keep the draft when the host cancels", async () => {
		const { user, onPublish } = renderButton();
		await user.click(screen.getByRole("button", { name: "Publish" }));

		await user.click(await screen.findByRole("button", { name: "Not yet" }));

		expect(onPublish).not.toHaveBeenCalled();
	});

	it("should show the error and stay open when publishing fails", async () => {
		const { user } = renderButton({ ok: false, message: "This event could not be found." });
		await user.click(screen.getByRole("button", { name: "Publish" }));

		await user.click(await screen.findByRole("button", { name: "Publish event" }));

		expect(await screen.findByText("This event could not be found.")).toBeVisible();
		expect(screen.getByRole("alertdialog")).toBeVisible();
	});
});
