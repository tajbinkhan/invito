import { routerMock } from "../../../../test/mocks/next-navigation";
import { server } from "../../../../test/mocks/server";
import { renderWithProviders, screen } from "../../../../test/utils/render";
import { HttpResponse, http } from "msw";
import { describe, expect, it } from "vitest";

import { ProfileForm } from "@/features/account/components/profile-form";

const updateUserUrl = "*/api/auth/update-user";

function renderForm() {
	return renderWithProviders(<ProfileForm name="Amina Rahman" email="amina@example.com" />);
}

describe("ProfileForm", () => {
	it("should show the email as text and keep Save off when the name has not changed", () => {
		renderForm();

		expect(screen.getByText("amina@example.com")).toBeVisible();
		expect(screen.getByLabelText("Name")).toHaveValue("Amina Rahman");
		expect(screen.getByRole("button", { name: "Save name" })).toBeDisabled();
	});

	it("should show an error on the name when it is cleared", async () => {
		const { user } = renderForm();

		await user.clear(screen.getByLabelText("Name"));
		await user.click(screen.getByRole("button", { name: "Save name" }));

		expect(await screen.findByText("Enter your name")).toBeVisible();
		expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
	});

	it("should send the trimmed name, say it is saved and refresh the page when saving succeeds", async () => {
		let body: unknown;
		server.use(
			http.post(updateUserUrl, async ({ request }) => {
				body = await request.json();
				return HttpResponse.json({ status: true });
			})
		);
		const { user } = renderForm();

		await user.clear(screen.getByLabelText("Name"));
		await user.type(screen.getByLabelText("Name"), " Amina Begum ");
		await user.click(screen.getByRole("button", { name: "Save name" }));

		expect(await screen.findByText("Name saved.")).toBeVisible();
		expect(body).toEqual({ name: "Amina Begum" });
		expect(routerMock.refresh).toHaveBeenCalledOnce();
		expect(screen.getByRole("button", { name: "Save name" })).toBeDisabled();
	});

	it("should show the server's error when saving fails", async () => {
		server.use(http.post(updateUserUrl, () => HttpResponse.json({}, { status: 500 })));
		const { user } = renderForm();

		await user.type(screen.getByLabelText("Name"), " Begum");
		await user.click(screen.getByRole("button", { name: "Save name" }));

		expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong. Try again.");
		expect(routerMock.refresh).not.toHaveBeenCalled();
	});

	it("should disable the button while saving", async () => {
		let release: () => void = () => {};
		server.use(
			http.post(updateUserUrl, async () => {
				await new Promise<void>(resolve => {
					release = resolve;
				});
				return HttpResponse.json({ status: true });
			})
		);
		const { user } = renderForm();

		await user.type(screen.getByLabelText("Name"), " Begum");
		await user.click(screen.getByRole("button", { name: "Save name" }));

		expect(await screen.findByRole("button", { name: /save name/i, busy: true })).toBeDisabled();

		// Let the request finish so it does not outlive the test.
		release();
		expect(await screen.findByText("Name saved.")).toBeVisible();
	});
});
