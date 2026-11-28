import { useState } from "react";
import type { DefaultValues } from "react-hook-form";
import { type Mock, describe, expect, it, vi } from "vitest";

import { NewEventDetailsForm } from "@/features/events/components/new-event-details-form";
import { newEventDetails } from "@/features/events/utils/new-event-details";
import type { EventDetailsInput } from "@/features/invitations/schemas/event-schemas";

import { buildEventDetails } from "../../../../test/factories/event-details.factory";
import { renderWithProviders, screen } from "../../../../test/utils/render";

type HarnessProps = {
	defaultValues: DefaultValues<EventDetailsInput>;
	onSave: Parameters<typeof NewEventDetailsForm>[0]["onSave"];
	onBack: (values: EventDetailsInput) => void;
};

// The create flow owns the step index; this stands in for it.
function Harness({ defaultValues, onSave, onBack }: HarnessProps) {
	const [stepIndex, setStepIndex] = useState(0);
	return (
		<NewEventDetailsForm
			defaultValues={defaultValues}
			designId="red-and-gold"
			stepIndex={stepIndex}
			onStepChange={setStepIndex}
			onBack={onBack}
			submitLabel="Save draft"
			onSave={onSave}
		/>
	);
}

type RenderFormOptions = {
	defaultValues?: DefaultValues<EventDetailsInput>;
	onSave?: Mock<HarnessProps["onSave"]>;
};

function renderForm(props: RenderFormOptions = {}) {
	const onSave =
		props.onSave ?? vi.fn<HarnessProps["onSave"]>().mockResolvedValue({ ok: true });
	const onBack = vi.fn<HarnessProps["onBack"]>();
	const view = renderWithProviders(
		<Harness
			defaultValues={props.defaultValues ?? newEventDetails("wedding", "bn")}
			onSave={onSave}
			onBack={onBack}
		/>
	);
	return { ...view, onSave, onBack };
}

describe("NewEventDetailsForm", () => {
	it("should stay on the step and show its errors when the host continues with missing fields", async () => {
		const { user, onSave } = renderForm();

		await user.clear(screen.getByLabelText("Title"));
		await user.click(screen.getByRole("button", { name: "Continue" }));

		expect(await screen.findByText("Enter a title")).toBeVisible();
		expect(screen.getByText("Enter the groom's name")).toBeVisible();
		expect(screen.getByText("Enter the bride's name")).toBeVisible();
		expect(screen.getByLabelText("Title")).toHaveFocus();
		expect(screen.queryByLabelText("Venue name")).not.toBeInTheDocument();
		expect(onSave).not.toHaveBeenCalled();
	});

	it("should not show a later step's errors when the host continues from a valid step", async () => {
		const { user } = renderForm({ defaultValues: newEventDetails("other", "en") });

		await user.click(screen.getByRole("button", { name: "Continue" }));

		expect(await screen.findByLabelText("Venue name")).toBeVisible();
		expect(screen.queryByText("Enter the venue name")).not.toBeInTheDocument();
	});

	it("should keep what the host typed when they go back a step", async () => {
		const { user } = renderForm({ defaultValues: newEventDetails("other", "en") });
		await user.click(screen.getByRole("button", { name: "Continue" }));
		await user.type(await screen.findByLabelText("Venue name"), "Sample Community Hall");

		await user.click(screen.getByRole("button", { name: "Back" }));
		await user.click(screen.getByRole("button", { name: "Continue" }));

		expect(await screen.findByLabelText("Venue name")).toHaveValue("Sample Community Hall");
	});

	it("should hand back the values typed so far when the host goes back from the first step", async () => {
		const { user, onBack } = renderForm({ defaultValues: newEventDetails("other", "en") });

		await user.clear(screen.getByLabelText("Title"));
		await user.type(screen.getByLabelText("Title"), "Our picnic");
		await user.click(screen.getByRole("button", { name: "Back" }));

		expect(onBack).toHaveBeenCalledWith(expect.objectContaining({ title: "Our picnic" }));
	});

	it("should save the details from the last step when every step is valid", async () => {
		const details = buildEventDetails();
		const { user, onSave } = renderForm({ defaultValues: details });

		for (let step = 0; step < 3; step += 1) {
			await user.click(await screen.findByRole("button", { name: "Continue" }));
		}
		await user.click(await screen.findByRole("button", { name: /save draft/i }));

		await expect.poll(() => onSave.mock.calls).toEqual([[details]]);
	});

	it("should return to the step with the server's field error when saving fails", async () => {
		const onSave = vi.fn<HarnessProps["onSave"]>().mockResolvedValue({
			ok: false,
			message: "Check the highlighted fields.",
			fieldErrors: [{ path: "venueName", message: "Enter the venue name" }]
		});
		const { user } = renderForm({ defaultValues: buildEventDetails(), onSave });

		for (let step = 0; step < 3; step += 1) {
			await user.click(await screen.findByRole("button", { name: "Continue" }));
		}
		await user.click(await screen.findByRole("button", { name: /save draft/i }));

		expect(await screen.findByText("Enter the venue name")).toBeVisible();
		expect(screen.getByLabelText("Venue name")).toHaveAttribute("aria-invalid", "true");
		expect(screen.getByText("Check the highlighted fields.")).toBeVisible();
	});
});
