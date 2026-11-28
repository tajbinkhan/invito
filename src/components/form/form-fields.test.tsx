import { renderWithProviders, screen } from "../../../test/utils/render";
import { useForm } from "react-hook-form";
import { describe, expect, it } from "vitest";

import { TextInputField } from "@/components/form/form-fields";

function EmailForm({ label }: { label: string }) {
	const form = useForm({ defaultValues: { email: "" } });
	return (
		<form>
			<TextInputField control={form.control} name="email" label={label} placeholder="Email" />
		</form>
	);
}

describe("TextInputField", () => {
	it("should give each field its own id when two forms on a page use the same name", () => {
		renderWithProviders(
			<>
				<EmailForm label="Old page email" />
				<EmailForm label="New page email" />
			</>
		);

		const first = screen.getByLabelText("Old page email");
		const second = screen.getByLabelText("New page email");

		expect(first).not.toBe(second);
		expect(first.id).not.toBe(second.id);
	});
});
