import { renderWithProviders, screen, waitFor, within } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import type { EventLinkActionResult } from "@/features/invitations/types/event-link";
import { EventLinkCard } from "@/features/sharing/components/event-link-card";

const url = "https://invito.test/e/AbCdEfGhIjKlMnOpQrStUv";
const message = `You're invited!\n\nHolud\n\n${url}`;

function renderCard(overrides: Partial<Parameters<typeof EventLinkCard>[0]> = {}) {
	const onToggle = vi
		.fn<(on: boolean) => Promise<EventLinkActionResult>>()
		.mockResolvedValue({ ok: true, link: { on: true, code: "x", published: true } });
	const onReset = vi
		.fn<() => Promise<EventLinkActionResult>>()
		.mockResolvedValue({ ok: true, link: { on: true, code: "y", published: true } });
	const view = renderWithProviders(
		<EventLinkCard
			on
			url={url}
			published
			message={message}
			onToggle={onToggle}
			onReset={onReset}
			{...overrides}
		/>
	);
	return { ...view, onToggle, onReset };
}

describe("EventLinkCard", () => {
	it("should show the link's address with Copy and Reset when the link is on", () => {
		renderCard();

		expect(screen.getByRole("switch", { name: "Event link" })).toBeChecked();
		expect(screen.getByText(url)).toBeVisible();
		expect(screen.getByRole("button", { name: "Copy event link" })).toBeEnabled();
		expect(screen.getByRole("button", { name: "Reset link" })).toBeEnabled();
	});

	it("should hide the address and Copy when the link is off", () => {
		renderCard({ on: false, url: null });

		expect(screen.getByRole("switch", { name: "Event link" })).not.toBeChecked();
		expect(screen.getByText(/off/i)).toBeVisible();
		expect(screen.queryByRole("button", { name: "Copy event link" })).toBeNull();
	});

	it("should turn the link on when the host flips the switch", async () => {
		const { user, onToggle } = renderCard({ on: false, url: null });

		await user.click(screen.getByRole("switch", { name: "Event link" }));

		expect(onToggle).toHaveBeenCalledWith(true);
	});

	it("should turn the link off when the host flips the switch", async () => {
		const { user, onToggle } = renderCard();

		await user.click(screen.getByRole("switch", { name: "Event link" }));

		expect(onToggle).toHaveBeenCalledWith(false);
	});

	it("should disable the switch while the change is saving", async () => {
		const { user, onToggle } = renderCard({ on: false, url: null });
		onToggle.mockReturnValue(new Promise(() => {}));

		await user.click(screen.getByRole("switch", { name: "Event link" }));

		expect(screen.getByRole("switch", { name: "Event link" })).toHaveAttribute(
			"aria-disabled",
			"true"
		);
	});

	it("should show the error when the change fails", async () => {
		const { user, onToggle } = renderCard({ on: false, url: null });
		onToggle.mockResolvedValue({ ok: false, message: "This event could not be found." });

		await user.click(screen.getByRole("switch", { name: "Event link" }));

		expect(await screen.findByText("This event could not be found.")).toBeVisible();
	});

	it("should explain that the link waits for publishing while the event is a draft", () => {
		renderCard({ published: false });

		expect(screen.getByText(/starts working when you publish the event/i)).toBeVisible();
	});

	it("should copy the address", async () => {
		const { user } = renderCard();

		await user.click(screen.getByRole("button", { name: "Copy event link" }));

		expect(await navigator.clipboard.readText()).toBe(url);
		expect(screen.getByRole("status")).toHaveTextContent("Link copied");
	});

	it("should open WhatsApp's share picker with the event link message when the link is on", () => {
		renderCard();

		const share = screen.getByRole("link", { name: "Share event link on WhatsApp" });
		expect(share).toHaveAttribute("href", `https://wa.me/?text=${encodeURIComponent(message)}`);
		expect(share).toHaveAttribute("target", "_blank");
	});

	it("should disable Share on WhatsApp while the event is a draft", () => {
		renderCard({ published: false });

		expect(screen.queryByRole("link", { name: "Share event link on WhatsApp" })).toBeNull();
		expect(screen.getByRole("button", { name: "Share event link on WhatsApp" })).toBeDisabled();
	});

	it("should hide Share on WhatsApp when the link is off", () => {
		renderCard({ on: false, url: null });

		expect(screen.queryByRole("link", { name: "Share event link on WhatsApp" })).toBeNull();
		expect(screen.queryByRole("button", { name: "Share event link on WhatsApp" })).toBeNull();
	});

	it("should ask before resetting, then reset", async () => {
		const { user, onReset } = renderCard();

		await user.click(screen.getByRole("button", { name: "Reset link" }));
		const dialog = await screen.findByRole("alertdialog");
		expect(onReset).not.toHaveBeenCalled();
		await user.click(within(dialog).getByRole("button", { name: "Reset link" }));

		expect(onReset).toHaveBeenCalledOnce();
		await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
	});

	it("should leave the link alone when the host keeps it", async () => {
		const { user, onReset } = renderCard();

		await user.click(screen.getByRole("button", { name: "Reset link" }));
		await user.click(
			within(await screen.findByRole("alertdialog")).getByRole("button", { name: "Keep link" })
		);

		expect(onReset).not.toHaveBeenCalled();
	});
});
