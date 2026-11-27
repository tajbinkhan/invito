import { renderWithProviders, screen } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { DesignPickerForm } from "@/features/events/components/design-picker-form";
import { sampleEventDetails } from "@/features/events/utils/sample-event-details";
import { buildCardContent } from "@/features/invitations/utils/build-card-content";

const content = buildCardContent(sampleEventDetails("walima", "bn"));

describe("DesignPickerForm", () => {
	it("should show all seven designs filled with the given content", () => {
		renderWithProviders(
			<DesignPickerForm content={content} submitLabel="Continue" onChoose={vi.fn()} />
		);

		expect(screen.getAllByRole("radio")).toHaveLength(7);
		expect(screen.getAllByText("ওয়ালিমার দাওয়াত")).toHaveLength(7);
	});

	it("should ask for a design when the host continues without one", async () => {
		const onChoose = vi.fn();
		const { user } = renderWithProviders(
			<DesignPickerForm content={content} submitLabel="Continue" onChoose={onChoose} />
		);

		await user.click(screen.getByRole("button", { name: "Continue" }));

		expect(await screen.findByText("Pick a design")).toBeVisible();
		expect(onChoose).not.toHaveBeenCalled();
	});

	it("should continue with the design the host picked", async () => {
		const onChoose = vi.fn().mockResolvedValue({ ok: true });
		const { user } = renderWithProviders(
			<DesignPickerForm content={content} submitLabel="Continue" onChoose={onChoose} />
		);

		await user.click(screen.getByRole("radio", { name: "Navy jali" }));
		await user.click(screen.getByRole("button", { name: "Continue" }));

		await expect.poll(() => onChoose.mock.calls).toEqual([["navy-jali"]]);
	});

	it("should start with the event's current design picked when one is given", () => {
		renderWithProviders(
			<DesignPickerForm
				content={content}
				currentDesignId="jamdani"
				submitLabel="Use this design"
				onChoose={vi.fn()}
			/>
		);

		expect(screen.getByRole("radio", { name: "Jamdani" })).toBeChecked();
	});

	it("should show the message when saving the design fails", async () => {
		const onChoose = vi
			.fn()
			.mockResolvedValue({ ok: false, message: "This event could not be found." });
		const { user } = renderWithProviders(
			<DesignPickerForm
				content={content}
				currentDesignId="jamdani"
				submitLabel="Use this design"
				onChoose={onChoose}
			/>
		);

		await user.click(screen.getByRole("button", { name: "Use this design" }));

		expect(await screen.findByRole("alert")).toHaveTextContent("This event could not be found.");
	});
});
