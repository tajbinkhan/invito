import { renderWithProviders, screen } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { ShareButtons } from "@/features/sharing/components/share-buttons";

const link = "https://invito.test/i/AbCdEfGhIjKlMnOpQrStUv";

function renderButtons(overrides: Partial<Parameters<typeof ShareButtons>[0]> = {}) {
	const onSent = vi.fn().mockResolvedValue({ ok: true });
	const onReminded = vi.fn().mockResolvedValue({ ok: true });
	const view = renderWithProviders(
		<ShareButtons
			guestName="Rahim Uddin"
			phone="01711-223344"
			message={`Dear Rahim Uddin,\n${link}`}
			link={link}
			canShare
			onSent={onSent}
			onReminded={onReminded}
			step="invite"
			{...overrides}
		/>
	);
	return { ...view, onSent, onReminded };
}

describe("ShareButtons", () => {
	it("should open a WhatsApp chat with the guest's number and the message", () => {
		renderButtons();

		const whatsApp = screen.getByRole("link", { name: "WhatsApp Rahim Uddin" });

		expect(whatsApp).toHaveAttribute(
			"href",
			`https://wa.me/8801711223344?text=${encodeURIComponent(`Dear Rahim Uddin,\n${link}`)}`
		);
		expect(whatsApp).toHaveAttribute("target", "_blank");
	});

	it("should open WhatsApp's share picker when the guest has no number", () => {
		renderButtons({ phone: "" });

		expect(screen.getByRole("link", { name: "WhatsApp Rahim Uddin" })).toHaveAttribute(
			"href",
			`https://wa.me/?text=${encodeURIComponent(`Dear Rahim Uddin,\n${link}`)}`
		);
	});

	it("should mark the guest sent when the host uses the WhatsApp button", async () => {
		const { user, onSent } = renderButtons();
		const whatsApp = screen.getByRole("link", { name: "WhatsApp Rahim Uddin" });
		// jsdom can't open the WhatsApp tab; only the click matters here.
		whatsApp.addEventListener("click", event => event.preventDefault());

		await user.click(whatsApp);

		expect(onSent).toHaveBeenCalledTimes(1);
	});

	it.each([
		["invite", "WhatsApp Rahim Uddin", "WhatsApp"],
		["resend", "WhatsApp Rahim Uddin", "Resend"],
		["remind", "Remind on WhatsApp: Rahim Uddin", "Remind"],
		["remind-again", "Remind again on WhatsApp: Rahim Uddin", "Remind again"]
	] as const)("should name the WhatsApp button for the step %s", (step, name, text) => {
		renderButtons({ step });

		expect(screen.getByRole("link", { name })).toHaveTextContent(text);
	});

	it.each([
		["remind", "Remind on WhatsApp: Rahim Uddin"],
		["remind-again", "Remind again on WhatsApp: Rahim Uddin"]
	] as const)("should record a reminder and not an invitation for %s", async (step, name) => {
		const { user, onSent, onReminded } = renderButtons({ step });
		const whatsApp = screen.getByRole("link", { name });
		// jsdom can't open the WhatsApp tab; only the click matters here.
		whatsApp.addEventListener("click", event => event.preventDefault());

		await user.click(whatsApp);

		expect(onReminded).toHaveBeenCalledTimes(1);
		expect(onSent).not.toHaveBeenCalled();
	});

	it("should not count copying the link as a reminder", async () => {
		const { user, onSent, onReminded } = renderButtons({ step: "remind" });

		await user.click(screen.getByRole("button", { name: "Copy link for Rahim Uddin" }));

		expect(onReminded).not.toHaveBeenCalled();
		expect(onSent).toHaveBeenCalledTimes(1);
	});

	it("should copy the guest's link and mark the guest sent", async () => {
		const { user, onSent } = renderButtons();

		await user.click(screen.getByRole("button", { name: "Copy link for Rahim Uddin" }));

		expect(await navigator.clipboard.readText()).toBe(link);
		expect(onSent).toHaveBeenCalledTimes(1);
		expect(screen.getByRole("status")).toHaveTextContent("Link copied");
	});

	it("should say so and not mark the guest sent when copying fails", async () => {
		const { user, onSent } = renderButtons();
		vi.spyOn(navigator.clipboard, "writeText").mockRejectedValueOnce(new Error("Denied"));

		await user.click(screen.getByRole("button", { name: "Copy link for Rahim Uddin" }));

		expect(screen.getByRole("status")).toHaveTextContent("Couldn't copy the link");
		expect(onSent).not.toHaveBeenCalled();
	});

	it("should disable both buttons while the event is a draft", () => {
		renderButtons({ canShare: false });

		expect(screen.queryByRole("link", { name: "WhatsApp Rahim Uddin" })).not.toBeInTheDocument();
		expect(screen.getByRole("button", { name: "WhatsApp Rahim Uddin" })).toBeDisabled();
		expect(screen.getByRole("button", { name: "Copy link for Rahim Uddin" })).toBeDisabled();
	});
});
