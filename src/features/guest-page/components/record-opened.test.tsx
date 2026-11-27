import { renderWithProviders } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { RecordOpened } from "@/features/guest-page/components/record-opened";
import { recordOpenedAction } from "@/features/invitations/actions/invitation-actions";

// The Server Action is the network boundary here; its own rules are tested
// in invitation-actions.test.ts against the real module.
vi.mock("@/features/invitations/actions/invitation-actions", () => ({
	recordOpenedAction: vi.fn(async () => undefined)
}));

describe("RecordOpened", () => {
	it("should report the invitation opened from the browser once the page has loaded", () => {
		renderWithProviders(<RecordOpened code="AbCdEfGhIjKlMnOpQrStUv" />);

		expect(recordOpenedAction).toHaveBeenCalledWith("AbCdEfGhIjKlMnOpQrStUv");
	});

	it("should render nothing the guest can see", () => {
		const { container } = renderWithProviders(<RecordOpened code="AbCdEfGhIjKlMnOpQrStUv" />);

		expect(container).toBeEmptyDOMElement();
	});
});
