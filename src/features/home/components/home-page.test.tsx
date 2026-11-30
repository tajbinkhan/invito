import { renderWithProviders, screen, within } from "../../../../test/utils/render";
import { describe, expect, it } from "vitest";

import { designIds } from "@/features/designs/schemas/design-id";
import { HomePage } from "@/features/home/components/home-page";

describe("HomePage", () => {
	it("should draw every design with invented sample content", () => {
		renderWithProviders(<HomePage />);

		const designs = within(
			screen.getByRole("region", { name: "Eleven designs, drawn with your details" })
		);
		expect(designs.getAllByRole("figure")).toHaveLength(designIds.length);
		expect(designs.getByText("Green arch")).toBeVisible();
		expect(designs.getByText("Navy jali")).toBeVisible();
		expect(designs.getByText("Jamdani")).toBeVisible();
		expect(designs.getByText("Confetti")).toBeVisible();
		expect(designs.getAllByText("Rafi Ahmed")).toHaveLength(designIds.length);
	});

	it("should list each occasion with its Bengali name", () => {
		renderWithProviders(<HomePage />);

		const occasions = within(screen.getByRole("region", { name: "A card for every occasion" }));
		expect(occasions.getAllByRole("listitem")).toHaveLength(6);
		expect(occasions.getByText("Walima")).toBeVisible();
		expect(occasions.getByText("গায়ে হলুদ")).toBeVisible();
	});

	it("should list every question and open its answer", async () => {
		const { user } = renderWithProviders(<HomePage />);

		const questions = within(screen.getByRole("region", { name: "Questions" }));
		expect(questions.getAllByRole("button")).toHaveLength(6);
		await user.click(
			questions.getByRole("button", { name: "Do guests need an account or an app?" })
		);

		expect(questions.getByText(/The link opens in the phone's browser/)).toBeVisible();
	});

	it("should show no picture copied from a real card", () => {
		renderWithProviders(<HomePage />);

		const pictures = screen.queryAllByRole("img");
		// next/image encodes the file path into its own URL.
		const sources = pictures.map(picture => decodeURIComponent(picture.getAttribute("src") ?? ""));
		expect(sources.filter(source => source.includes("/designs/"))).toEqual([]);
	});
});
