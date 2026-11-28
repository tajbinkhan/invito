// @vitest-environment node
import { buildGuestPage } from "../../../../test/factories/guest-page.factory";
import { loadImage } from "@napi-rs/canvas";
import { describe, expect, it } from "vitest";

import { designIds } from "@/features/designs/schemas/design-id";
import {
	invitationImageSize,
	renderInvitationImage
} from "@/features/sharing/utils/invitation-image";

// JPEG files start with the bytes FF D8 FF.
const isJpeg = (bytes: Buffer) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;

// WhatsApp's documented limit is 600 KB; some reports say 300 KB.
const whatsAppSafeBytes = 300_000;

describe("renderInvitationImage", () => {
	it.each(designIds)(
		"should draw a square JPEG under 300 KB when the design is %s",
		async designId => {
			const page = buildGuestPage({ designId });

			const jpeg = await renderInvitationImage({ status: "available", page });

			expect(isJpeg(jpeg)).toBe(true);
			expect(jpeg.byteLength).toBeLessThan(whatsAppSafeBytes);
			const image = await loadImage(jpeg);
			expect({ width: image.width, height: image.height }).toEqual(invitationImageSize);
		}
	);

	it("should draw a square JPEG with no names when the invitation is unavailable", async () => {
		const jpeg = await renderInvitationImage({ status: "unavailable" });

		expect(isJpeg(jpeg)).toBe(true);
		const image = await loadImage(jpeg);
		expect({ width: image.width, height: image.height }).toEqual(invitationImageSize);
	});

	it("should draw a different picture when the names differ", async () => {
		const first = buildGuestPage({ details: { language: "en" } });
		const second = buildGuestPage({
			details: {
				language: "en",
				honorees: {
					type: "walima",
					groom: { name: "Another Groom", parents: "" },
					bride: { name: "Another Bride", parents: "" }
				}
			}
		});

		const [a, b] = await Promise.all([
			renderInvitationImage({ status: "available", page: first }),
			renderInvitationImage({ status: "available", page: second })
		]);

		expect(a.equals(b)).toBe(false);
	});
});
