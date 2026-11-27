import { renderWithProviders, screen, within } from "../../../../test/utils/render";
import { describe, expect, it } from "vitest";

import { HomePage } from "@/features/home/components/home-page";

describe("HomePage", () => {
	it("should draw the sample designs with invented sample content", () => {
		renderWithProviders(<HomePage />);

		const designs = within(screen.getByRole("region", { name: "A few of the designs" }));
		expect(designs.getAllByRole("figure")).toHaveLength(3);
		expect(designs.getByText("Green arch")).toBeVisible();
		expect(designs.getByText("Navy jali")).toBeVisible();
		expect(designs.getByText("Jamdani")).toBeVisible();
		expect(designs.getAllByText("Rafi Ahmed")).toHaveLength(3);
	});

	it("should show no picture copied from a real card", () => {
		renderWithProviders(<HomePage />);

		const pictures = screen.queryAllByRole("img");
		// next/image encodes the file path into its own URL.
		const sources = pictures.map(picture => decodeURIComponent(picture.getAttribute("src") ?? ""));
		expect(sources.filter(source => source.includes("/designs/"))).toEqual([]);
	});
});
