import { renderWithProviders, screen } from "../../../../test/utils/render";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { requireHost } from "@/features/auth/utils/session";
import { invitations } from "@/features/invitations/utils/app-invitations";
import { EventLinkPanel } from "@/features/sharing/components/event-link-panel";

// The panel's own data reads. The database is never reached in this test.
vi.mock("@/lib/db", () => ({ db: {} }));
vi.mock("@/features/auth/utils/session", () => ({ requireHost: vi.fn() }));
vi.mock("@/features/sharing/utils/app-url", () => ({ appUrl: "https://invito.test" }));
vi.mock("@/features/invitations/actions/event-link-actions", () => ({
	setEventLinkAction: vi.fn(),
	resetEventLinkAction: vi.fn()
}));
vi.mock("@/features/invitations/utils/app-invitations", () => ({
	invitations: { getEventLink: vi.fn(), getShareSettings: vi.fn() }
}));

const shareSettings = {
	eventTitle: "Holud",
	language: "en",
	template: "Dear {guest},\n\n{event}\n\n{link}",
	isDefault: true,
	reminderTemplate: "Are you coming, {guest}? {link}"
} as const;

describe("EventLinkPanel", () => {
	beforeEach(() => {
		vi.mocked(requireHost).mockResolvedValue({
			id: "host-1",
			name: "Karim Ahmed",
			email: "host@example.test"
		});
		vi.mocked(invitations.getShareSettings).mockResolvedValue(shareSettings);
	});

	it("should show the event link card when the link and share settings load", async () => {
		vi.mocked(invitations.getEventLink).mockResolvedValue({
			on: true,
			code: "AbCdEfGhIjKlMnOpQrStUv",
			published: true
		});

		renderWithProviders(await EventLinkPanel({ eventId: "event-1" }));

		expect(screen.getByRole("switch", { name: "Event link" })).toBeChecked();
		expect(screen.getByText("https://invito.test/e/AbCdEfGhIjKlMnOpQrStUv")).toBeVisible();
		expect(screen.queryByRole("alert")).toBeNull();
	});

	it("should show an error when loading the event link throws", async () => {
		vi.mocked(invitations.getEventLink).mockRejectedValue(new Error("connection lost"));

		renderWithProviders(await EventLinkPanel({ eventId: "event-1" }));

		expect(screen.getByRole("alert")).toHaveTextContent("Couldn't load the event link");
		expect(screen.queryByRole("switch")).toBeNull();
	});

	it("should show an error when the event link or share settings come back empty", async () => {
		vi.mocked(invitations.getEventLink).mockResolvedValue({
			on: false,
			code: null,
			published: true
		});
		vi.mocked(invitations.getShareSettings).mockResolvedValue(null);

		renderWithProviders(await EventLinkPanel({ eventId: "event-1" }));

		expect(screen.getByRole("alert")).toHaveTextContent("Couldn't load the event link");
	});
});
