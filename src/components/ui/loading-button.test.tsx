import { renderWithProviders, screen } from "../../../test/utils/render";
import { describe, expect, it, vi } from "vitest";

import { LoadingButton } from "@/components/ui/loading-button";

describe("LoadingButton", () => {
	it("should run the click handler when not loading", async () => {
		const onClick = vi.fn();
		const { user } = renderWithProviders(<LoadingButton onClick={onClick}>Save</LoadingButton>);

		await user.click(screen.getByRole("button", { name: "Save" }));

		expect(onClick).toHaveBeenCalledTimes(1);
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
	});

	it("should be disabled and show a spinner when loading", async () => {
		const onClick = vi.fn();
		const { user } = renderWithProviders(
			<LoadingButton loading onClick={onClick}>
				Save
			</LoadingButton>
		);

		const button = screen.getByRole("button", { name: /save/i });
		await user.click(button);

		expect(button).toBeDisabled();
		expect(button).toHaveAttribute("aria-busy", "true");
		expect(screen.getByRole("status", { name: "Loading" })).toBeInTheDocument();
		expect(onClick).not.toHaveBeenCalled();
	});

	it("should stay disabled when disabled is set and it is not loading", () => {
		renderWithProviders(<LoadingButton disabled>Save</LoadingButton>);

		expect(screen.getByRole("button", { name: "Save" })).toBeDisabled();
		expect(screen.queryByRole("status")).not.toBeInTheDocument();
	});
});
