import { describe, expect, it, vi } from "vitest";

import { EventStartForm } from "@/features/events/components/event-start-form";

import { renderWithProviders, screen } from "../../../../test/utils/render";

describe("EventStartForm", () => {
	it("should ask for an event type when the host continues without one", async () => {
		const onStart = vi.fn();
		const { user } = renderWithProviders(<EventStartForm onStart={onStart} />);

		await user.click(screen.getByRole("button", { name: "Continue" }));

		expect(await screen.findByText("Pick an event type")).toBeVisible();
		expect(onStart).not.toHaveBeenCalled();
	});

	it("should continue with the chosen event type and event language", async () => {
		const onStart = vi.fn();
		const { user } = renderWithProviders(<EventStartForm onStart={onStart} />);

		await user.click(screen.getByRole("radio", { name: /walima/i }));
		await user.click(screen.getByRole("radio", { name: /english/i }));
		await user.click(screen.getByRole("button", { name: "Continue" }));

		await expect.poll(() => onStart.mock.calls).toEqual([[{ eventType: "walima", language: "en" }]]);
	});

	it("should start with Bengali as the event language", () => {
		renderWithProviders(<EventStartForm onStart={vi.fn()} />);

		expect(screen.getByRole("radio", { name: /bengali/i })).toBeChecked();
	});
});
