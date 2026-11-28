import { buildEventDetails } from "../../../../test/factories/event-details.factory";
import { renderWithProviders, screen, within } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { EventDetailsForm } from "@/features/events/components/event-details-form";
import { newEventDetails } from "@/features/events/utils/new-event-details";

function renderForm(props: Partial<Parameters<typeof EventDetailsForm>[0]> = {}) {
	const onSave = vi.fn().mockResolvedValue({ ok: true });
	const view = renderWithProviders(
		<EventDetailsForm
			defaultValues={newEventDetails("wedding", "bn")}
			designId="red-and-gold"
			submitLabel="Save draft"
			onSave={onSave}
			{...props}
		/>
	);
	return { ...view, onSave };
}

describe("EventDetailsForm", () => {
	it("should show an error on each missing required field when it is saved empty", async () => {
		const { user, onSave } = renderForm();

		await user.clear(screen.getByLabelText("Title"));
		await user.click(screen.getByRole("button", { name: /save draft/i }));

		expect(await screen.findByText("Enter a title")).toBeVisible();
		for (const message of [
			"Enter the groom's name",
			"Enter the bride's name",
			"Pick the date",
			"Pick the start time",
			"Enter the venue name",
			"Enter the address",
			"Enter the inviter's name"
		]) {
			expect(screen.getByText(message)).toBeVisible();
		}
		expect(screen.getByLabelText("Title")).toHaveAttribute("aria-invalid", "true");
		expect(screen.getByLabelText("Venue name")).toHaveAttribute("aria-invalid", "true");
		expect(onSave).not.toHaveBeenCalled();
	});

	it.each([
		{
			eventType: "wedding",
			fields: ["Groom's name", "Groom's parents", "Bride's name", "Bride's parents"]
		},
		{
			eventType: "anniversary",
			fields: ["First partner's name", "Second partner's name", "Years married"]
		},
		{ eventType: "birthday", fields: ["Birthday person's name", "Age they are turning"] }
	] as const)(
		"should ask for $fields when the event type is $eventType",
		({ eventType, fields }) => {
			renderForm({ defaultValues: newEventDetails(eventType, "en") });

			for (const field of fields) {
				expect(screen.getByLabelText(field)).toBeInTheDocument();
			}
		}
	);

	it("should not show an honoree section when the event type is Other", () => {
		renderForm({ defaultValues: newEventDetails("other", "en") });

		expect(screen.queryByRole("group", { name: "Honorees" })).not.toBeInTheDocument();
	});

	it("should show the years error when an anniversary is saved without them", async () => {
		const { user } = renderForm({ defaultValues: newEventDetails("anniversary", "en") });

		// The save bar shows once something changes.
		await user.type(screen.getByLabelText("First partner's name"), "Selim");
		await user.click(screen.getByRole("button", { name: /save draft/i }));

		expect(await screen.findByText("Enter the number of years")).toBeVisible();
		expect(screen.getByLabelText("Years married")).toHaveAttribute("aria-invalid", "true");
	});

	it("should update the card preview as the host types", async () => {
		const { user } = renderForm();
		const card = screen.getByRole("article", { name: "শুভ বিবাহের দাওয়াত" });

		await user.type(screen.getByLabelText("Venue name"), "Sample Community Hall");
		await user.type(screen.getByLabelText("Groom's name"), "Rafiq");

		expect(within(card).getByText("Sample Community Hall")).toBeVisible();
		expect(within(card).getByText("Rafiq")).toBeVisible();
	});

	it("should show the Bengali date worked out from the event date when the event is Bengali", () => {
		renderForm({ defaultValues: buildEventDetails() });

		expect(screen.getByLabelText("Bengali date")).toHaveAttribute(
			"placeholder",
			"২৭ অগ্রহায়ণ ১৪৩৩ বঙ্গাব্দ"
		);
	});

	it("should not ask for a Bengali date when the event is English", () => {
		renderForm({ defaultValues: buildEventDetails({ language: "en" }) });

		expect(screen.queryByLabelText("Bengali date")).not.toBeInTheDocument();
	});

	it("should add and remove inviters", async () => {
		const { user } = renderForm();

		await user.click(screen.getByRole("button", { name: "Add inviter" }));
		expect(screen.getAllByLabelText("Inviter's name")).toHaveLength(2);

		await user.click(screen.getByRole("button", { name: "Remove inviter 2" }));
		expect(screen.getAllByLabelText("Inviter's name")).toHaveLength(1);
		expect(screen.getByRole("button", { name: "Remove inviter 1" })).toBeDisabled();
	});

	it("should send the details when they are valid", async () => {
		const details = buildEventDetails();
		const { user, onSave } = renderForm({ defaultValues: details });

		await user.type(screen.getByLabelText("Venue name"), " Annex");
		await user.click(screen.getByRole("button", { name: /save draft/i }));

		await expect
			.poll(() => onSave.mock.calls)
			.toEqual([[{ ...details, venueName: `${details.venueName} Annex` }]]);
	});

	it("should show the server's error under the field when saving fails", async () => {
		const onSave = vi.fn().mockResolvedValue({
			ok: false,
			message: "Check the highlighted fields.",
			fieldErrors: [{ path: "venueName", message: "Enter the venue name" }]
		});
		const { user } = renderForm({ defaultValues: buildEventDetails(), onSave });

		await user.type(screen.getByLabelText("Venue name"), " Annex");
		await user.click(screen.getByRole("button", { name: /save draft/i }));

		expect(await screen.findByText("Enter the venue name")).toBeVisible();
		expect(screen.getByText("Check the highlighted fields.")).toBeVisible();
	});

	it("should show the save bar only once something changes, and hide it after discarding", async () => {
		const { user } = renderForm({ defaultValues: buildEventDetails() });

		expect(screen.queryByText("Unsaved changes")).toBeNull();
		await user.type(screen.getByLabelText("Venue name"), " Annex");
		expect(screen.getByText("Unsaved changes")).toBeVisible();

		await user.click(screen.getByRole("button", { name: "Discard" }));
		await user.click(await screen.findByRole("button", { name: "Discard changes" }));

		expect(screen.queryByText("Unsaved changes")).toBeNull();
		expect(screen.getByLabelText("Venue name")).not.toHaveValue(expect.stringContaining("Annex"));
	});
});
