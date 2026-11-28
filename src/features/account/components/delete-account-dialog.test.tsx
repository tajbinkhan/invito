import { routerMock } from "../../../../test/mocks/next-navigation";
import { server } from "../../../../test/mocks/server";
import { renderWithProviders, screen, within } from "../../../../test/utils/render";
import { HttpResponse, http } from "msw";
import { describe, expect, it, vi } from "vitest";

import { DeleteAccountDialog } from "@/features/account/components/delete-account-dialog";

const deleteUserUrl = "*/api/auth/delete-user";
const email = "amina@example.com";

/** Answers the delete request and records the body the dialog sent. */
function answerDelete(response: () => Response = () => HttpResponse.json({ success: true })) {
	const sent: { body: string | null } = { body: null };
	server.use(
		http.post(deleteUserUrl, async ({ request }) => {
			sent.body = await request.text();
			return response();
		})
	);
	return sent;
}

async function openDialog(hasPassword: boolean) {
	const view = renderWithProviders(<DeleteAccountDialog email={email} hasPassword={hasPassword} />);
	await view.user.click(screen.getByRole("button", { name: "Delete account" }));
	const dialog = await screen.findByRole("alertdialog", { name: "Delete your account?" });
	return { ...view, dialog };
}

describe("DeleteAccountDialog", () => {
	it("should explain what is deleted when the host opens it", async () => {
		const { dialog } = await openDialog(true);

		expect(dialog).toHaveTextContent(
			"Your account, every event, every guest list and every RSVP are removed for good."
		);
		expect(dialog).toHaveTextContent("Every invitation link you sent stops working.");
	});

	it("should refuse and send nothing when the typed email is not the account's", async () => {
		const sent = answerDelete();
		const { user, dialog } = await openDialog(true);

		await user.type(within(dialog).getByLabelText("Your email"), "someone@example.com");
		await user.type(within(dialog).getByLabelText("Password"), "password123");
		await user.click(within(dialog).getByRole("button", { name: "Delete account" }));

		expect(await screen.findByText("This doesn't match your account email")).toBeVisible();
		expect(sent.body).toBeNull();
	});

	it("should ask for the password when the host has one and leaves it empty", async () => {
		const { user, dialog } = await openDialog(true);

		await user.type(within(dialog).getByLabelText("Your email"), email);
		await user.click(within(dialog).getByRole("button", { name: "Delete account" }));

		expect(await screen.findByText("Enter your password")).toBeVisible();
		expect(within(dialog).getByLabelText("Password")).toHaveAttribute("aria-invalid", "true");
	});

	it("should send the password and go home when a host with a password confirms", async () => {
		const sent = answerDelete();
		const { user, dialog } = await openDialog(true);

		await user.type(within(dialog).getByLabelText("Your email"), email);
		await user.type(within(dialog).getByLabelText("Password"), "password123");
		await user.click(within(dialog).getByRole("button", { name: "Delete account" }));

		await expect.poll(() => routerMock.push.mock.calls).toEqual([["/"]]);
		expect(routerMock.refresh).toHaveBeenCalledOnce();
		expect(JSON.parse(sent.body ?? "")).toEqual({ password: "password123" });
	});

	it("should ask for no password and send none when the host signs in with Google only", async () => {
		const sent = answerDelete();
		const { user, dialog } = await openDialog(false);

		expect(within(dialog).queryByLabelText("Password")).toBeNull();
		await user.type(within(dialog).getByLabelText("Your email"), email);
		await user.click(within(dialog).getByRole("button", { name: "Delete account" }));

		await expect.poll(() => routerMock.push.mock.calls).toEqual([["/"]]);
		expect(JSON.parse(sent.body || "{}")).toEqual({});
	});

	it("should tell a Google-only host to sign in again and stay open when the session is too old", async () => {
		answerDelete(() =>
			HttpResponse.json(
				{
					code: "SESSION_EXPIRED",
					message: "Session expired. Re-authenticate to perform this action."
				},
				{ status: 400 }
			)
		);
		const { user, dialog } = await openDialog(false);

		await user.type(within(dialog).getByLabelText("Your email"), email);
		await user.click(within(dialog).getByRole("button", { name: "Delete account" }));

		expect(await within(dialog).findByRole("alert")).toHaveTextContent(
			"You signed in more than a day ago. Sign out, sign in again, then try once more."
		);
		expect(screen.getByRole("alertdialog")).toBeVisible();
		expect(routerMock.push).not.toHaveBeenCalled();
	});

	it("should put the server's error on the password when it is wrong", async () => {
		answerDelete(() =>
			HttpResponse.json({ code: "INVALID_PASSWORD", message: "Invalid password" }, { status: 400 })
		);
		const { user, dialog } = await openDialog(true);

		await user.type(within(dialog).getByLabelText("Your email"), email);
		await user.type(within(dialog).getByLabelText("Password"), "wrong-password");
		await user.click(within(dialog).getByRole("button", { name: "Delete account" }));

		expect(await screen.findByText("That password isn't right")).toBeVisible();
		expect(within(dialog).getByLabelText("Password")).toHaveAttribute("aria-invalid", "true");
		expect(routerMock.push).not.toHaveBeenCalled();
	});

	it("should disable both buttons while deleting", async () => {
		let release: () => void = () => {};
		server.use(
			http.post(deleteUserUrl, async () => {
				await new Promise<void>(resolve => {
					release = resolve;
				});
				return HttpResponse.json({ success: true });
			})
		);
		const { user, dialog } = await openDialog(false);

		await user.type(within(dialog).getByLabelText("Your email"), email);
		await user.click(within(dialog).getByRole("button", { name: "Delete account" }));

		expect(
			await within(dialog).findByRole("button", { name: /delete account/i, busy: true })
		).toBeDisabled();
		expect(within(dialog).getByRole("button", { name: "Keep account" })).toBeDisabled();

		// Let the request finish so it does not outlive the test.
		release();
		await expect.poll(() => routerMock.push.mock.calls.length).toBe(1);
	});

	it("should close without deleting when the host keeps the account", async () => {
		const sent = answerDelete();
		const { user } = await openDialog(true);

		await user.click(screen.getByRole("button", { name: "Keep account" }));

		await vi.waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
		expect(sent.body).toBeNull();
	});
});
