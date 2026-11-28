import { renderWithProviders, screen } from "../../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { ErrorScreen } from "@/features/errors/components/error-screen";

const secretMessage = "connect ECONNREFUSED db.internal:5432";

describe("ErrorScreen", () => {
	it("should call retry when the visitor presses Try again", async () => {
		const retry = vi.fn();
		const { user } = renderWithProviders(
			<ErrorScreen error={new Error(secretMessage)} retry={retry} />
		);

		await user.click(screen.getByRole("button", { name: "Try again" }));

		expect(retry).toHaveBeenCalledOnce();
	});

	it("should show a generic message and never the error's own message when rendering fails", () => {
		renderWithProviders(<ErrorScreen error={new Error(secretMessage)} retry={vi.fn()} />);

		expect(screen.getByRole("heading", { level: 1, name: "Something went wrong" })).toBeVisible();
		expect(screen.queryByText(secretMessage, { exact: false })).toBeNull();
		expect(screen.getByRole("button", { name: "Go to the home page" })).toHaveAttribute(
			"href",
			"/"
		);
	});

	it("should show the reference code when the error has a digest", () => {
		const error = Object.assign(new Error(secretMessage), { digest: "4096731352" });

		renderWithProviders(<ErrorScreen error={error} retry={vi.fn()} />);

		expect(screen.getByText("4096731352")).toBeVisible();
		expect(screen.queryByText(secretMessage, { exact: false })).toBeNull();
	});

	it("should leave out the reference code when the error has no digest", () => {
		renderWithProviders(<ErrorScreen error={new Error(secretMessage)} retry={vi.fn()} />);

		expect(screen.queryByText(/Reference code/)).toBeNull();
	});
});
