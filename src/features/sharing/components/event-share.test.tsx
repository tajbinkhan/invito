import { renderWithProviders, screen } from "../../../../test/utils/render";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { requireHost } from "@/features/auth/utils/session";
import {
	saveReminderMessageAction,
	saveShareMessageAction
} from "@/features/invitations/actions/share-actions";
import { invitations } from "@/features/invitations/utils/app-invitations";
import { EventShare } from "@/features/sharing/components/event-share";

// The section's own data reads. The database is never reached in this test.
vi.mock("@/lib/db", () => ({ db: {} }));
vi.mock("@/features/auth/utils/session", () => ({ requireHost: vi.fn() }));
vi.mock("@/features/sharing/utils/app-url", () => ({ appUrl: "https://invito.test" }));
vi.mock("@/features/invitations/actions/share-actions", () => ({
	saveShareMessageAction: vi.fn(),
	saveReminderMessageAction: vi.fn()
}));
vi.mock("@/features/invitations/utils/app-invitations", () => ({
	invitations: { getShareSettings: vi.fn(), listGuests: vi.fn() }
}));

describe("EventShare", () => {
	beforeEach(() => {
		vi.mocked(requireHost).mockResolvedValue({
			id: "host-1",
			name: "Karim Ahmed",
			email: "host@example.test"
		});
		vi.mocked(invitations.getShareSettings).mockResolvedValue({
			eventTitle: "Holud",
			language: "en",
			template: "Come, {guest}: {link}",
			isDefault: false,
			reminderTemplate: "Are you coming, {guest}? {link}"
		});
		vi.mocked(invitations.listGuests).mockResolvedValue({
			eventId: "event-1",
			defaultSeatLimit: 2,
			eventDesignId: "red-and-gold",
			startsAt: new Date("2026-12-12T07:30:00Z"),
			timeZone: "Asia/Dhaka",
			rsvpDeadline: null,
			guests: [],
			totals: { attending: { guests: 0, people: 0 }, notAttending: 0, noAnswer: 0 }
		});
		vi.mocked(saveShareMessageAction).mockResolvedValue({ ok: true });
		vi.mocked(saveReminderMessageAction).mockResolvedValue({ ok: true });
	});

	it("should show the invitation message and the reminder, each with its own preview", async () => {
		renderWithProviders(<>{await EventShare({ eventId: "event-1" })}</>);

		expect(screen.getByLabelText("Message")).toHaveValue("Come, {guest}: {link}");
		expect(screen.getByLabelText("Reminder")).toHaveValue("Are you coming, {guest}? {link}");
		expect(screen.getByRole("region", { name: "How Rahim Uddin sees it" })).toHaveTextContent(
			"Come, Rahim Uddin:"
		);
		expect(
			screen.getByRole("region", { name: "How Rahim Uddin sees the reminder" })
		).toHaveTextContent("Are you coming, Rahim Uddin?");
	});

	it("should save only the reminder when the host saves the reminder", async () => {
		const { user } = renderWithProviders(<>{await EventShare({ eventId: "event-1" })}</>);

		await user.click(screen.getByRole("button", { name: "Save reminder" }));

		expect(await screen.findByText("Reminder saved.")).toBeVisible();
		expect(saveReminderMessageAction).toHaveBeenCalledWith("event-1", {
			template: "Are you coming, {guest}? {link}"
		});
		expect(saveShareMessageAction).not.toHaveBeenCalled();
	});

	it("should save only the invitation message when the host saves that message", async () => {
		const { user } = renderWithProviders(<>{await EventShare({ eventId: "event-1" })}</>);

		await user.click(screen.getByRole("button", { name: "Save message" }));

		expect(await screen.findByText("Message saved.")).toBeVisible();
		expect(saveShareMessageAction).toHaveBeenCalledWith("event-1", {
			template: "Come, {guest}: {link}"
		});
		expect(saveReminderMessageAction).not.toHaveBeenCalled();
	});

	it("should put the default reminder back and leave the invitation message alone", async () => {
		const { user } = renderWithProviders(<>{await EventShare({ eventId: "event-1" })}</>);

		await user.click(screen.getByRole("button", { name: "Use the starting reminder" }));

		expect(screen.getByLabelText("Reminder")).toHaveDisplayValue(/We haven't had your answer yet/);
		expect(screen.getByLabelText("Message")).toHaveValue("Come, {guest}: {link}");
	});
});
