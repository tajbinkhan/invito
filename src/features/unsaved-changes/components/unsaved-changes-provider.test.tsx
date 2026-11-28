import { routerMock } from "../../../../test/mocks/next-navigation";
import { renderWithProviders, screen } from "../../../../test/utils/render";
import Link from "next/link";
import { describe, expect, it } from "vitest";

import { UnsavedChangesProvider } from "@/features/unsaved-changes/components/unsaved-changes-provider";
import {
	useReportUnsaved,
	useUnsavedChanges
} from "@/features/unsaved-changes/hooks/use-unsaved-changes";

function Editor({ unsaved }: { unsaved: boolean }) {
	useReportUnsaved("details", unsaved);
	const { isUnsaved } = useUnsavedChanges();
	return (
		<>
			<p>{isUnsaved("details") ? "Details unsaved" : "Details saved"}</p>
			<Link href="/events">Your events</Link>
		</>
	);
}

function renderEditor(unsaved: boolean) {
	return renderWithProviders(
		<UnsavedChangesProvider>
			<Editor unsaved={unsaved} />
		</UnsavedChangesProvider>
	);
}

describe("UnsavedChangesProvider", () => {
	it("should ask before following a link when a part of the page is unsaved", async () => {
		const { user } = renderEditor(true);

		expect(screen.getByText("Details unsaved")).toBeVisible();
		await user.click(screen.getByRole("link", { name: "Your events" }));

		expect(await screen.findByRole("alertdialog", { name: "Leave without saving?" })).toBeVisible();
		expect(routerMock.push).not.toHaveBeenCalled();
	});

	it("should stay on the page when the host keeps editing", async () => {
		const { user } = renderEditor(true);

		await user.click(screen.getByRole("link", { name: "Your events" }));
		await user.click(await screen.findByRole("button", { name: "Keep editing" }));

		expect(screen.queryByRole("alertdialog")).toBeNull();
		expect(routerMock.push).not.toHaveBeenCalled();
	});

	it("should go to the link when the host chooses to leave without saving", async () => {
		const { user } = renderEditor(true);

		await user.click(screen.getByRole("link", { name: "Your events" }));
		await user.click(await screen.findByRole("button", { name: "Leave without saving" }));

		expect(routerMock.push).toHaveBeenCalledWith("/events");
	});

	it("should block closing the tab only while something is unsaved", () => {
		const { rerender } = renderEditor(true);
		const unsavedEvent = new Event("beforeunload", { cancelable: true });
		window.dispatchEvent(unsavedEvent);
		expect(unsavedEvent.defaultPrevented).toBe(true);

		rerender(
			<UnsavedChangesProvider>
				<Editor unsaved={false} />
			</UnsavedChangesProvider>
		);
		const savedEvent = new Event("beforeunload", { cancelable: true });
		window.dispatchEvent(savedEvent);
		expect(savedEvent.defaultPrevented).toBe(false);
	});
});
