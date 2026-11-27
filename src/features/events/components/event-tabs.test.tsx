import { renderWithProviders, screen } from "../../../../test/utils/render";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import { EventTabs } from "@/features/events/components/event-tabs";

describe("EventTabs", () => {
	it("should show the event content first", () => {
		renderWithProviders(
			<EventTabs eventId="e1">
				<p>Event form</p>
			</EventTabs>
		);

		expect(screen.getByText("Event form")).toBeVisible();
	});

	it("should show the guest page preview frame when the host opens the Preview tab", async () => {
		const user = userEvent.setup();
		renderWithProviders(
			<EventTabs eventId="e1">
				<p>Event form</p>
			</EventTabs>
		);

		await user.click(screen.getByRole("tab", { name: "Preview" }));

		expect(screen.getByTitle("Preview of the guest page")).toHaveAttribute(
			"src",
			"/events/e1/preview"
		);
	});
});
