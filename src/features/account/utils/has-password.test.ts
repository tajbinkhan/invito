// @vitest-environment node
import { type TestDb, createTestDb } from "../../../../test/db";
import { createHost } from "../../../../test/factories/host.factory";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { account } from "@/lib/db/schema";

import { hostHasPassword } from "@/features/account/utils/has-password";

describe("hostHasPassword", () => {
	let testDb: TestDb;

	beforeEach(async () => {
		testDb = await createTestDb();
	});

	afterEach(async () => {
		await testDb.close();
	});

	async function addAccount(userId: string, providerId: string, password: string | null) {
		await testDb.db.insert(account).values({
			id: crypto.randomUUID(),
			accountId: userId,
			providerId,
			userId,
			password,
			updatedAt: new Date("2026-11-28T10:00:00Z")
		});
	}

	it.each([
		{ label: "a password", accounts: [["credential", "hashed-password"]], expected: true },
		{
			label: "Google and a password",
			accounts: [
				["google", null],
				["credential", "hashed-password"]
			],
			expected: true
		},
		{ label: "Google only", accounts: [["google", null]], expected: false },
		{ label: "an empty credential account", accounts: [["credential", null]], expected: false },
		{ label: "no accounts", accounts: [], expected: false }
	] as { label: string; accounts: [string, string | null][]; expected: boolean }[])(
		"should return $expected when the host has $label",
		async ({ accounts, expected }) => {
			const host = await createHost(testDb.db);
			for (const [providerId, password] of accounts) {
				await addAccount(host.id, providerId, password);
			}

			expect(await hostHasPassword(testDb.db, host.id)).toBe(expected);
		}
	);

	it("should return false when only another host has a password", async () => {
		const host = await createHost(testDb.db);
		const other = await createHost(testDb.db);
		await addAccount(other.id, "credential", "hashed-password");

		expect(await hostHasPassword(testDb.db, host.id)).toBe(false);
	});
});
