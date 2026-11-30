import { renderWithProviders, screen, within } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { designIds } from "@/features/designs/schemas/design-id";
import { DesignPickerForm } from "@/features/events/components/design-picker-form";
import { sampleEventDetails } from "@/features/events/utils/sample-event-details";
import { buildCardContent } from "@/features/invitations/utils/build-card-content";

const content = buildCardContent(sampleEventDetails("walima", "bn"));

describe("DesignPickerForm", () => {
	it("should show every design filled with the given content", () => {
		renderWithProviders(
			<DesignPickerForm
				content={content}
				eventType="walima"
				submitLabel="Continue"
				onChoose={vi.fn()}
			/>
		);

		expect(screen.getAllByRole("radio")).toHaveLength(designIds.length);
		expect(screen.getAllByText("ওয়ালিমার দাওয়াত")).toHaveLength(designIds.length);
	});

	it("should show the designs made for the event type first when some exist", () => {
		renderWithProviders(
			<DesignPickerForm
				content={content}
				eventType="birthday"
				submitLabel="Continue"
				onChoose={vi.fn()}
			/>
		);

		const suggested = screen.getByRole("region", { name: "Birthday designs" });
		const more = screen.getByRole("region", { name: "More designs" });
		expect(within(suggested).getAllByRole("radio")).toHaveLength(1);
		expect(within(suggested).getByRole("radio", { name: "Confetti" })).toBeVisible();
		expect(within(more).getAllByRole("radio")).toHaveLength(designIds.length - 1);
	});

	it("should show one list without headings when no design is made for the event type", () => {
		renderWithProviders(
			<DesignPickerForm
				content={content}
				eventType="other"
				submitLabel="Continue"
				onChoose={vi.fn()}
			/>
		);

		expect(screen.queryByRole("region")).not.toBeInTheDocument();
		expect(screen.getAllByRole("radio")).toHaveLength(designIds.length);
	});

	it("should ask for a design when the host continues without one", async () => {
		const onChoose = vi.fn();
		const { user } = renderWithProviders(
			<DesignPickerForm
				content={content}
				eventType="walima"
				submitLabel="Continue"
				onChoose={onChoose}
			/>
		);

		await user.click(screen.getByRole("button", { name: "Continue" }));

		expect(await screen.findByText("Pick a design")).toBeVisible();
		expect(onChoose).not.toHaveBeenCalled();
	});

	it("should continue with the design the host picked", async () => {
		const onChoose = vi.fn().mockResolvedValue({ ok: true });
		const { user } = renderWithProviders(
			<DesignPickerForm
				content={content}
				eventType="walima"
				submitLabel="Continue"
				onChoose={onChoose}
			/>
		);

		await user.click(screen.getByRole("radio", { name: "Navy jali" }));
		await user.click(screen.getByRole("button", { name: "Continue" }));

		await expect.poll(() => onChoose.mock.calls).toEqual([["navy-jali"]]);
	});

	it("should start with the event's current design picked when one is given", () => {
		renderWithProviders(
			<DesignPickerForm
				content={content}
				eventType="walima"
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
				eventType="walima"
				currentDesignId="jamdani"
				submitLabel="Use this design"
				onChoose={onChoose}
			/>
		);

		await user.click(screen.getByRole("button", { name: "Use this design" }));

		expect(await screen.findByRole("alert")).toHaveTextContent("This event could not be found.");
	});
});
