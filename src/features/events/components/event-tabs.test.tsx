import { renderWithProviders, screen } from "../../../../test/utils/render";
import { describe, expect, it } from "vitest";

import { EventTabs } from "@/features/events/components/event-tabs";
import { UnsavedChangesProvider } from "@/features/unsaved-changes/components/unsaved-changes-provider";
import { useReportUnsaved } from "@/features/unsaved-changes/hooks/use-unsaved-changes";

function renderTabs() {
	return renderWithProviders(
		<EventTabs
			eventId="e1"
			details={<p>Details form</p>}
			guests={<p>Guest list</p>}
			share={<p>Share message</p>}
		/>
	);
}

function EditedPart({ name }: { name: string }) {
	useReportUnsaved(name, true);
	return <p>Edited</p>;
}

describe("EventTabs", () => {
	it.each(["share", "reminder"])(
		"should mark the Message tab when the %s message has unsaved changes",
		async part => {
			renderWithProviders(
				<UnsavedChangesProvider>
					<EventTabs
						eventId="e1"
						details={<p>Details form</p>}
						guests={<p>Guest list</p>}
						share={<EditedPart name={part} />}
					/>
				</UnsavedChangesProvider>
			);

			expect(await screen.findByRole("tab", { name: /^Message.*unsaved changes/ })).toBeVisible();
		}
	);

	it("should offer the Details, Guests, Share and Preview tabs in that order", () => {
		renderTabs();

		expect(screen.getAllByRole("tab").map(tab => tab.textContent)).toEqual([
			"Details",
			"Guests",
			"Message",
			"Preview"
		]);
	});

	it("should show the details first", () => {
		renderTabs();

		expect(screen.getByRole("tab", { name: "Details" })).toHaveAttribute("aria-selected", "true");
		expect(screen.getByText("Details form")).toBeVisible();
		expect(screen.queryByText("Guest list")).not.toBeVisible();
	});

	it("should show the guest list first when the event is published", () => {
		renderWithProviders(
			<EventTabs
				eventId="e1"
				defaultTab="guests"
				details={<p>Details form</p>}
				guests={<p>Guest list</p>}
				share={<p>Share message</p>}
			/>
		);

		expect(screen.getByRole("tab", { name: "Guests" })).toHaveAttribute("aria-selected", "true");
		expect(screen.getByText("Guest list")).toBeVisible();
	});

	it("should stay on the open tab when the default changes after publishing", () => {
		const props = {
			eventId: "e1",
			details: <p>Details form</p>,
			guests: <p>Guest list</p>,
			share: <p>Share message</p>
		};
		const { rerender } = renderWithProviders(<EventTabs {...props} defaultTab="details" />);

		rerender(<EventTabs {...props} defaultTab="guests" />);

		expect(screen.getByRole("tab", { name: "Details" })).toHaveAttribute("aria-selected", "true");
	});

	it.each([
		["Guests", "Guest list"],
		["Message", "Share message"]
	])("should show the %s tab's content when the host opens it", async (tab, content) => {
		const { user } = renderTabs();

		await user.click(screen.getByRole("tab", { name: tab }));

		expect(screen.getByText(content)).toBeVisible();
		expect(screen.queryByText("Details form")).not.toBeVisible();
	});

	it("should keep the details form mounted while another tab is open", async () => {
		const { user } = renderTabs();

		await user.click(screen.getByRole("tab", { name: "Guests" }));

		expect(screen.getByText("Details form")).toBeInTheDocument();
	});

	it("should show the guest page preview frame when the host opens the Preview tab", async () => {
		const { user } = renderTabs();

		await user.click(screen.getByRole("tab", { name: "Preview" }));

		expect(screen.getByTitle("Preview of the guest page")).toHaveAttribute(
			"src",
			"/events/e1/preview"
		);
	});

	it("should offer no design picker when every guest sees the event's design", async () => {
		const { user } = renderWithProviders(
			<EventTabs
				eventId="e1"
				details={<p>Details form</p>}
				guests={<p>Guest list</p>}
				share={<p>Share message</p>}
				previewDesigns={[{ value: "red-and-gold", label: "Red and gold" }]}
			/>
		);

		await user.click(screen.getByRole("tab", { name: "Preview" }));

		expect(screen.queryByRole("combobox", { name: "Preview the design" })).toBeNull();
	});

	it("should preview a guest's own design when the host picks it", async () => {
		const { user } = renderWithProviders(
			<EventTabs
				eventId="e1"
				details={<p>Details form</p>}
				guests={<p>Guest list</p>}
				share={<p>Share message</p>}
				previewDesigns={[
					{ value: "red-and-gold", label: "Red and gold" },
					{ value: "jamdani", label: "Jamdani" }
				]}
			/>
		);
		await user.click(screen.getByRole("tab", { name: "Preview" }));
		const picker = screen.getByRole("combobox", { name: "Preview the design" });
		expect(picker).toHaveTextContent("Red and gold (event's design)");

		await user.click(picker);
		await user.click(await screen.findByRole("option", { name: "Jamdani" }));

		expect(screen.getByTitle("Preview of the guest page")).toHaveAttribute(
			"src",
			"/events/e1/preview?design=jamdani"
		);
	});
});
