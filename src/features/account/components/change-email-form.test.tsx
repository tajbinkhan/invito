import { server } from "../../../../test/mocks/server";
import { renderWithProviders, screen } from "../../../../test/utils/render";
import { HttpResponse, http } from "msw";
import { describe, expect, it } from "vitest";

import { ChangeEmailForm } from "@/features/account/components/change-email-form";

const changeEmailUrl = "*/api/auth/change-email";

function renderForm() {
	return renderWithProviders(<ChangeEmailForm email="amina@example.com" />);
}

/** Records the body of every change email request in this test. */
function captureChangeEmail(): unknown[] {
	const bodies: unknown[] = [];
	server.use(
		http.post(changeEmailUrl, async ({ request }) => {
			bodies.push(await request.json());
			return HttpResponse.json({ status: true });
		})
	);
	return bodies;
}

describe("ChangeEmailForm", () => {
	it("should show the current email and an empty new email field when it opens", () => {
		renderForm();

		expect(screen.getByText("amina@example.com")).toBeVisible();
		expect(screen.getByLabelText("New email")).toHaveValue("");
		expect(screen.getByRole("button", { name: "Change email" })).toBeEnabled();
	});

	it.each([
		["empty", "", "Enter your email"],
		["not an email", "amina", "Enter a valid email"],
		["the current email", "Amina@example.com", "This is already your email"]
	])(
		"should show an error and send nothing when the new email is %s",
		async (_label, typed, message) => {
			const bodies = captureChangeEmail();
			const { user } = renderForm();

			if (typed) await user.type(screen.getByLabelText("New email"), typed);
			await user.click(screen.getByRole("button", { name: "Change email" }));

			expect(await screen.findByText(message)).toBeVisible();
			expect(screen.getByLabelText("New email")).toHaveAttribute("aria-invalid", "true");
			expect(bodies).toEqual([]);
		}
	);

	it("should send only the trimmed new email, clear the field and say where the link went when the request succeeds", async () => {
		const bodies = captureChangeEmail();
		const { user } = renderForm();

		await user.type(screen.getByLabelText("New email"), " amina.new@example.com ");
		await user.click(screen.getByRole("button", { name: "Change email" }));

		expect(await screen.findByRole("status")).toHaveTextContent(
			"We sent a link to amina@example.com. Open it to confirm, and we will send a last link to amina.new@example.com."
		);
		expect(bodies).toEqual([{ newEmail: "amina.new@example.com" }]);
		expect(screen.getByLabelText("New email")).toHaveValue("");
	});

	it("should show the taken error on the field when another account uses the address", async () => {
		server.use(
			http.post(changeEmailUrl, () =>
				HttpResponse.json({ code: "EMAIL_TAKEN", message: "taken" }, { status: 400 })
			)
		);
		const { user } = renderForm();

		await user.type(screen.getByLabelText("New email"), "other@example.com");
		await user.click(screen.getByRole("button", { name: "Change email" }));

		expect(
			await screen.findByText("Another account uses this email. Choose a different one.")
		).toBeVisible();
		expect(screen.getByLabelText("New email")).toHaveAttribute("aria-invalid", "true");
		expect(screen.getByRole("status")).toHaveTextContent("");
	});

	it("should show the server's error on the form when the request fails", async () => {
		server.use(http.post(changeEmailUrl, () => HttpResponse.json({}, { status: 500 })));
		const { user } = renderForm();

		await user.type(screen.getByLabelText("New email"), "amina.new@example.com");
		await user.click(screen.getByRole("button", { name: "Change email" }));

		expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong. Try again.");
		expect(screen.getByLabelText("New email")).toHaveValue("amina.new@example.com");
	});

	it("should disable the button while the request is on its way", async () => {
		let release: () => void = () => {};
		server.use(
			http.post(changeEmailUrl, async () => {
				await new Promise<void>(resolve => {
					release = resolve;
				});
				return HttpResponse.json({ status: true });
			})
		);
		const { user } = renderForm();

		await user.type(screen.getByLabelText("New email"), "amina.new@example.com");
		await user.click(screen.getByRole("button", { name: "Change email" }));

		expect(await screen.findByRole("button", { name: /change email/i, busy: true })).toBeDisabled();

		// Let the request finish so it does not outlive the test.
		release();
		expect(await screen.findByText(/We sent a link/)).toBeVisible();
	});
});
