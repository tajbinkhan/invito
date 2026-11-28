import { buildGuestPage } from "../../../../test/factories/guest-page.factory";
import { renderWithProviders, screen, within } from "../../../../test/utils/render";
import { describe, expect, it } from "vitest";

import { CardViewer } from "@/features/guest-page/components/card-viewer";
import { guestPageText } from "@/features/guest-page/utils/guest-page-text";

function renderViewer(language: "en" | "bn" = "en") {
	const page = buildGuestPage({ details: { language, title: "Walima of Rahim" } });
	return renderWithProviders(
		<CardViewer page={page} text={guestPageText[page.language]}>
			<p>The card on the page</p>
		</CardViewer>
	);
}

describe("CardViewer", () => {
	it("should show the card full screen when the guest taps it", async () => {
		const { user } = renderViewer();

		await user.click(screen.getByRole("button", { name: "View the full card" }));

		const dialog = screen.getByRole("dialog", { name: "Walima of Rahim" });
		expect(within(dialog).getByRole("article", { name: "Walima of Rahim" })).toBeVisible();
	});

	it("should label the buttons in Bengali when the event is in Bengali", async () => {
		const { user } = renderViewer("bn");

		await user.click(screen.getByRole("button", { name: "পুরো কার্ড দেখুন" }));

		const dialog = screen.getByRole("dialog");
		expect(within(dialog).getByRole("button", { name: "বড় করে দেখুন" })).toBeVisible();
		expect(within(dialog).getByRole("button", { name: "বন্ধ করুন" })).toBeVisible();
	});

	it("should switch between Zoom in and Zoom out when the guest zooms", async () => {
		const { user } = renderViewer();
		await user.click(screen.getByRole("button", { name: "View the full card" }));
		const dialog = within(screen.getByRole("dialog"));

		await user.click(dialog.getByRole("button", { name: "Zoom in" }));
		expect(dialog.getByRole("button", { name: "Zoom out" })).toBeVisible();

		await user.click(dialog.getByRole("button", { name: "Zoom out" }));
		expect(dialog.getByRole("button", { name: "Zoom in" })).toBeVisible();
	});

	it.each([
		["the Close button", "button"],
		["Escape", "escape"]
	])("should close the full view when the guest presses %s", async (_label, how) => {
		const { user } = renderViewer();
		await user.click(screen.getByRole("button", { name: "View the full card" }));

		if (how === "escape") {
			await user.keyboard("{Escape}");
		} else {
			await user.click(screen.getByRole("button", { name: "Close" }));
		}

		expect(screen.queryByRole("dialog")).toBeNull();
		expect(screen.getByText("The card on the page")).toBeVisible();
	});

	it("should open at the fitted size again when the guest zoomed in and closed it", async () => {
		const { user } = renderViewer();
		await user.click(screen.getByRole("button", { name: "View the full card" }));
		await user.click(screen.getByRole("button", { name: "Zoom in" }));
		await user.click(screen.getByRole("button", { name: "Close" }));

		await user.click(screen.getByRole("button", { name: "View the full card" }));

		expect(screen.getByRole("button", { name: "Zoom in" })).toBeVisible();
	});
});
